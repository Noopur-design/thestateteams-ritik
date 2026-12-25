/**
 * The shapes of the four paper ribbons that open like a zipper: two on each side, one in front of the other.
 * Left and right are mirror images, so a shape is stored once, as distances from the middle of the screen.
 */
type Point = [x: number, y: number];

/** tip → (curve) → outer → edge → (curve) → tip */
type Ribbon = { outerCurve: [Point, Point, Point]; edge: Point; innerCurve: [Point, Point, Point] };
type Shape = { height: number; closed: Ribbon; open: Ribbon };
export type RibbonSet = { spread: number; front: Shape; back: Shape; frontHeight: number; backHeight: number };

const WIDTH = 757;

/** Points as drawn in the design, for the left side, where x = 757 is the middle of the screen */
const ribbon = (...numbers: number[]): Ribbon => {
  const points: Point[] = [];
  for (let i = 0; i < numbers.length; i += 2) points.push([1 - numbers[i] / WIDTH, numbers[i + 1]]);
  const [a, b, c, edge, d, e, f] = points;
  return { outerCurve: [a, b, c], edge, innerCurve: [d, e, f] };
};

const desktop = {
  front: {
    height: 1125,
    open: ribbon(757, 360, 160, 610, 0, 1125, 0, 775, 240, 430, 690, 210, 757, 0),
    closed: ribbon(757, 360, 530, 610, 480, 1125, 480, 775, 590, 430, 730, 210, 757, 0),
  },
  back: {
    height: 1477,
    open: ribbon(757, 480, 140, 800, 1.1, 1477, 0, 940, 230, 510, 690, 280, 757, 0),
    closed: ribbon(757, 480, 545, 800, 485, 1477, 485, 940, 590, 510, 730, 280, 757, 0),
  },
};

const mobile = {
  front: {
    height: 865,
    open: ribbon(757, 313.467, 203.031, 470.839, 0, 864.724, 0, 595.095, 277.067, 332.672, 679.143, 189.216, 757, 0),
    closed: ribbon(757, 313.467, 546.548, 470.839, 469.34, 864.724, 469.34, 595.095, 574.685, 332.672, 727.474, 189.216, 757, 0),
  },
  back: {
    height: 1136,
    open: ribbon(757, 406.331, 179.515, 603.196, 1.09668, 1136, 0, 704.577, 269.723, 386.316, 679.309, 243.052, 757, 0),
    closed: ribbon(757, 406.331, 537.616, 603.196, 469.757, 1136, 469.34, 704.577, 571.895, 386.316, 727.537, 243.052, 757, 0),
  },
};

/** The shapes for a screen width. `spread` is the width of one side, and the heights are the ribbon heights, as parts of the screen width. */
export function getRibbons(width: number): RibbonSet {
  const isMobile = width < 1000;
  const shapes = isMobile ? mobile : desktop;
  const heightRatio = (isMobile ? 0.625 : 0.48) / WIDTH;
  return {
    ...shapes,
    spread: isMobile ? 0.625 : width >= 2000 ? 1.28 : 1.2,
    frontHeight: shapes.front.height * heightRatio,
    backHeight: shapes.back.height * heightRatio,
  };
}

const mix = (from: Point, to: Point, amount: number): Point => [from[0] + (to[0] - from[0]) * amount, from[1] + (to[1] - from[1]) * amount];

/** The shape part of the way from closed (0) to open (1). Below 0 it is folded tighter than closed. */
export function ribbonAt({ height, closed, open }: Shape, amount: number): Ribbon {
  const point = (from: Point, to: Point): Point => {
    const [x, y] = mix(from, to, amount);
    return [x, y / height];
  };
  const curve = (from: Ribbon["outerCurve"], to: Ribbon["outerCurve"]) => from.map((value, i) => point(value, to[i])) as Ribbon["outerCurve"];
  return { outerCurve: curve(closed.outerCurve, open.outerCurve), edge: point(closed.edge, open.edge), innerCurve: curve(closed.innerCurve, open.innerCurve) };
}

/** Where a point of a shape ends up on the canvas. `side` is -1 for left and 1 for right. */
export type Place = (point: Point, side: -1 | 1) => Point;

export function traceRibbon(context: CanvasRenderingContext2D, { outerCurve, edge, innerCurve }: Ribbon, side: -1 | 1, place: Place) {
  const at = (point: Point) => place(point, side);
  const outer = outerCurve[2];
  context.beginPath();
  context.moveTo(...at([0, 0]));
  context.bezierCurveTo(...at(outerCurve[0]), ...at(outerCurve[1]), ...at(outer));
  context.lineTo(...at([edge[0], outer[1]]));
  context.lineTo(...at(edge));
  context.bezierCurveTo(...at(innerCurve[0]), ...at(innerCurve[1]), ...at(innerCurve[2]));
  context.closePath();
}

/** Everything between the inner sides of a left and a right ribbon, down to `bottom` */
export function traceOpening(context: CanvasRenderingContext2D, { edge, innerCurve }: Ribbon, bottom: number, place: Place) {
  const [first, second, tip] = innerCurve;
  const [leftX] = place(edge, -1);
  const right = place(edge, 1);
  context.beginPath();
  context.moveTo(...place(tip, -1));
  context.bezierCurveTo(...place(second, -1), ...place(first, -1), ...place(edge, -1));
  context.lineTo(leftX, bottom);
  context.lineTo(right[0], bottom);
  context.lineTo(...right);
  context.bezierCurveTo(...place(first, 1), ...place(second, 1), ...place(tip, 1));
  context.closePath();
}
