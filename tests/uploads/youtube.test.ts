import { afterAll, afterEach, beforeEach, expect, test, vi } from "vitest";
import { GET as youtube } from "@/app/api/v1/youtube/route";
import { call, closeDb, login } from "../helpers";

const asked = vi.fn<typeof fetch>();
beforeEach(() => vi.stubGlobal("fetch", asked));
afterEach(() => {
  vi.unstubAllGlobals();
  asked.mockReset();
});
afterAll(closeDb);

const ask = (query: string, options: Parameters<typeof call>[1] = {}) => call(youtube, { path: `/api/v1/youtube?${query}`, ...options });
const ID = "dQw4w9WgXcQ";

test("asks YouTube for people who are logged in", async () => {
  asked.mockImplementation(async () => Response.json({ title: "A clip", author_name: "A channel", html: "<iframe>" }));
  expect((await ask(`id=${ID}`)).status).toBe(401);
  expect(asked).not.toHaveBeenCalled();
  const { cookie } = await login("viewer");
  expect(await ask(`id=${ID}`, { cookie })).toMatchObject({ status: 200, data: { title: "A clip", author: "A channel" } });
  expect(new URL(String(asked.mock.calls[0][0])).host).toBe("www.youtube.com");
});

test("takes nothing but the id of a video", async () => {
  const { cookie } = await login("editor");
  for (const query of ["", "id=", "id=short", `id=${ID}x`, "id=http://a.b/", `id=${ID}&url=http://evil.test`, `id=${encodeURIComponent("../../../a")}`])
    expect((await ask(query, { cookie })).status, query).toBe(422);
  expect(asked).not.toHaveBeenCalled();
});

test("says what is wrong with a video", async () => {
  const { cookie } = await login("editor");
  const codeFor = async (answer: () => Promise<Response>) => {
    asked.mockImplementation(answer);
    return (await ask(`id=${ID}`, { cookie })).error.code;
  };
  expect(await codeFor(async () => new Response("Not Found", { status: 404 }))).toBe("video_missing");
  expect(await codeFor(async () => new Response("Unauthorized", { status: 401 }))).toBe("video_private");
  expect(await codeFor(async () => new Response("", { status: 500 }))).toBe("youtube_silent");
  expect(await codeFor(async () => Promise.reject(new TypeError("fetch failed")))).toBe("youtube_silent");
  expect(await codeFor(async () => new Response("<html>"))).toBe("youtube_silent");
  expect(await codeFor(async () => Response.json({ title: "x".repeat(70_000), author_name: "" }))).toBe("youtube_silent");
});

test("works in the demo without a database, but not without end", async () => {
  const url = process.env.DATABASE_URL;
  delete process.env.DATABASE_URL;
  asked.mockImplementation(async () => Response.json({ title: "A clip", author_name: "A channel" }));
  try {
    expect(await ask(`id=${ID}`)).toMatchObject({ status: 200, data: { title: "A clip" } });
    expect((await ask("id=wrong")).status).toBe(422);
    const answers = [];
    for (let i = 0; i < 70; i++) answers.push((await ask(`id=${ID}`, { ip: "10.1.1.1" })).status);
    expect(answers).toContain(429);
    expect((await ask(`id=${ID}`, { ip: "10.1.1.2" })).status).toBe(200);
  } finally {
    process.env.DATABASE_URL = url;
  }
});
