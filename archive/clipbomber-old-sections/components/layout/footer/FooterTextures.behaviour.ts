import { Behaviour } from "@/lib/behaviour";
import { clamp } from "@/lib/maths";
import { scrollState } from "@/lib/smooth-scroll";

/** WebGL only pays off on computers. Elsewhere, and with reduced motion, the CSS masks stay. */
const QUERIES = ["(min-width: 1000px)", "(pointer: fine)", "(prefers-reduced-motion: no-preference)"];
const MAX_DPR = 1.5;
const MAX_WIDTH = 2880;

const VERTEX = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = vec2(a_pos.x * 0.5 + 0.5, 1.0 - (a_pos.y * 0.5 + 0.5));
  gl_Position = vec4(a_pos, 0.0, 1.0);
}`;

// Each layer covers everything below a slanted line, filled with an image that is fixed to the screen
const FRAGMENT = `
precision mediump float;
varying vec2 v_uv;
uniform sampler2D u_tex0, u_tex1, u_tex2;
uniform vec3 u_color[3];
uniform vec4 u_mask[3];
uniform vec2 u_focal[3];
uniform vec2 u_size[3];
uniform float u_progress;
uniform vec4 u_canvas;
uniform vec2 u_viewport;

vec2 coverUv(vec2 px, vec2 size, vec2 focal) {
  vec2 scaled = size * max(u_viewport.x / max(size.x, 1.0), u_viewport.y / max(size.y, 1.0));
  return (px - (u_viewport - scaled) * focal) / scaled;
}

vec4 layer(sampler2D tex, vec3 color, vec4 mask, vec2 focal, vec2 size, vec2 px) {
  float edge = mix(mix(mask.x, mask.y, u_progress), mix(mask.z, mask.w, u_progress), v_uv.x);
  if (v_uv.y < edge) return vec4(0.0);
  vec2 uv = coverUv(px, size, focal);
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) return vec4(color, 1.0);
  vec4 texel = texture2D(tex, uv);
  return vec4(mix(color, texel.rgb, texel.a), 1.0);
}

void main() {
  vec2 px = u_canvas.xy + v_uv * u_canvas.zw;
  vec4 a = layer(u_tex0, u_color[0], u_mask[0], u_focal[0], u_size[0], px);
  vec4 b = layer(u_tex1, u_color[1], u_mask[1], u_focal[1], u_size[1], px);
  vec4 c = layer(u_tex2, u_color[2], u_mask[2], u_focal[2], u_size[2], px);
  vec4 color = a;
  color = vec4(mix(color.rgb, b.rgb, b.a), max(color.a, b.a));
  color = vec4(mix(color.rgb, c.rgb, c.a), max(color.a, c.a));
  gl_FragColor = color;
}`;

/** "45%" → 0.45 */
const fraction = (value: string) => (parseFloat(value) || 0) / (value.trim().endsWith("%") ? 100 : 1);
const rgb = (color: string) => (color.match(/[\d.]+/g) ?? ["0", "0", "0"]).slice(0, 3).map((part) => Number(part) / 255);

async function loadImage(img: HTMLImageElement) {
  img.loading = "eager";
  if (!img.complete || !img.naturalWidth) {
    await new Promise((resolve) => {
      img.addEventListener("load", resolve, { once: true });
      img.addEventListener("error", resolve, { once: true });
    });
  }
}

export default class FooterTexturesBehaviour extends Behaviour {
  private media = QUERIES.map((query) => matchMedia(query));
  private canvas: HTMLCanvasElement | null = null;
  private gl: WebGLRenderingContext | null = null;
  private program: WebGLProgram | null = null;
  private generation = 0;
  private stops: (() => void)[] = [];
  private stopScroll?: () => void;
  private lastDraw = "";

  mount() {
    this.canvas = this.$("canvas");
    for (const query of this.media) query.addEventListener("change", this.sync);
    this.sync();
  }

  unmount() {
    for (const query of this.media) query.removeEventListener("change", this.sync);
    this.stop();
  }

  private sync = () => {
    if (this.media.every((query) => query.matches)) this.start().catch(() => this.stop());
    else this.stop();
  };

  private async start() {
    if (this.gl || !this.canvas) return;
    const generation = ++this.generation;
    const images = this.$$<HTMLImageElement>(".footer-mask img");
    await Promise.all(images.map(loadImage));
    if (generation !== this.generation) return;

    const { canvas } = this;
    const gl = canvas.getContext("webgl", { alpha: true, antialias: false });
    if (!gl) return;
    this.gl = gl;
    this.program = this.createProgram(gl);
    this.uploadImages(gl, images);
    this.readStyles();
    this.resize();
    this.el.dataset.webgl = "";

    const onLost = (event: Event) => {
      event.preventDefault();
      delete this.el.dataset.webgl;
    };
    const onRestored = () => {
      this.stop({ keepContext: true });
      this.sync();
    };
    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", onRestored);

    const resizeObserver = new ResizeObserver(() => {
      this.readStyles();
      this.resize();
      this.draw();
    });
    resizeObserver.observe(this.el);
    const observer = new IntersectionObserver(
      ([entry]) => {
        this.stopScroll?.();
        this.stopScroll = entry.isIntersecting ? scrollState.listen(this.draw) : undefined;
        if (entry.isIntersecting) this.draw();
      },
      { rootMargin: "50% 0px" },
    );
    observer.observe(this.el);

    this.stops.push(() => {
      resizeObserver.disconnect();
      observer.disconnect();
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
    });
    this.draw();
  }

  private stop({ keepContext = false } = {}) {
    this.generation += 1;
    this.stopScroll?.();
    this.stopScroll = undefined;
    for (const stop of this.stops.splice(0)) stop();
    if (this.program && !keepContext) this.gl?.deleteProgram(this.program);
    this.program = this.gl = null;
    this.lastDraw = "";
    delete this.el.dataset.webgl;
  }

  private createProgram(gl: WebGLRenderingContext) {
    const program = gl.createProgram();
    for (const [type, source] of [
      [gl.VERTEX_SHADER, VERTEX],
      [gl.FRAGMENT_SHADER, FRAGMENT],
    ] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? "WebGL program failed");
    gl.useProgram(program);

    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "a_pos");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);
    return program;
  }

  private uniform(name: string) {
    return this.program && this.gl ? this.gl.getUniformLocation(this.program, name) : null;
  }

  private uploadImages(gl: WebGLRenderingContext, images: HTMLImageElement[]) {
    images.forEach((image, i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      if (image.naturalWidth) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
      gl.uniform1i(this.uniform(`u_tex${i}`), i);
      gl.uniform2f(this.uniform(`u_size[${i}]`), image.naturalWidth || 1, image.naturalHeight || 1);
      const [x = "50%", y = "50%"] = getComputedStyle(image).objectPosition.split(/\s+/);
      gl.uniform2f(this.uniform(`u_focal[${i}]`), fraction(x), fraction(y));
    });
  }

  /** The colours and slants are set in CSS, and differ per screen size */
  private readStyles() {
    this.$$(".footer-mask").forEach((mask, i) => {
      const style = getComputedStyle(mask);
      const [r, g, b] = rgb(style.backgroundColor);
      const [ls, le, rs, re] = ["left-start", "left-end", "right-start", "right-end"].map((name) => fraction(style.getPropertyValue(`--mask-${name}`)));
      this.gl?.uniform3f(this.uniform(`u_color[${i}]`), r, g, b);
      this.gl?.uniform4f(this.uniform(`u_mask[${i}]`), ls, le, rs, re);
    });
    this.lastDraw = "";
  }

  private resize() {
    const { canvas, gl, el } = this;
    if (!canvas || !gl || !el.clientWidth || !el.clientHeight) return;
    const scale = Math.min(window.devicePixelRatio || 1, MAX_DPR, MAX_WIDTH / el.clientWidth);
    canvas.width = Math.round(el.clientWidth * scale);
    canvas.height = Math.max(1, Math.round(el.clientHeight * scale));
    gl.viewport(0, 0, canvas.width, canvas.height);
    this.lastDraw = "";
  }

  private draw = () => {
    const { gl } = this;
    if (!gl) return;
    const progress = clamp(0, 1, parseFloat(this.el.style.getPropertyValue("--progress")) || 0);
    const { left, top, width, height } = this.el.getBoundingClientRect();
    const key = [progress, top, width, height, window.innerWidth, window.innerHeight].join();
    if (key === this.lastDraw) return;
    this.lastDraw = key;
    gl.uniform1f(this.uniform("u_progress"), progress);
    gl.uniform4f(this.uniform("u_canvas"), left, top, width, height);
    gl.uniform2f(this.uniform("u_viewport"), window.innerWidth, window.innerHeight);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  };
}
