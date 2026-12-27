import { expect, test } from "vitest";
import { joined, withPart } from "@/lib/admin/site-state";
import { defaults } from "@/lib/cms/defaults";

const item = (id: string, title = id) => ({ id, title });

test("different texts of two people are joined, the same one is not", () => {
  const before = { one: "1", two: "2" };
  expect(joined(before, { one: "mine", two: "2" }, { one: "1", two: "theirs" })).toEqual({ one: "mine", two: "theirs" });
  expect(joined(before, { one: "mine", two: "2" }, { one: "theirs", two: "2" })).toBeUndefined();
  expect(joined(before, { one: "same", two: "2" }, { one: "same", two: "2" })).toEqual({ one: "same", two: "2" });
});

test("lists are joined entry by entry", () => {
  const before = [item("a"), item("b"), item("c")];
  // One adds a video, the other one writes a new title
  expect(joined(before, [item("new"), ...before], [item("a"), item("b", "B"), item("c")])).toEqual([item("new"), item("a"), item("b", "B"), item("c")]);
  // Both add one
  expect(joined(before, [item("mine"), ...before], [item("theirs"), ...before])).toEqual([item("mine"), item("theirs"), ...before]);
  // One deletes, the other one moves
  expect(joined(before, [item("a"), item("c")], [item("c"), item("a"), item("b")])).toEqual([item("c"), item("a")]);
  // One deletes what the other one has changed
  expect(joined(before, [item("a"), item("c")], [item("a"), item("b", "B"), item("c")])).toBeUndefined();
  // Both move
  expect(joined(before, [item("b"), item("a"), item("c")], [item("a"), item("c"), item("b")])).toBeUndefined();
});

test("lists without names are one thing", () => {
  expect(joined(["a", "b"], ["a", "x"], ["y", "b"])).toBeUndefined();
  expect(joined(["a", "b"], ["a", "x"], ["a", "b"])).toEqual(["a", "x"]);
});

test("a changed text leaves the other texts to the code", () => {
  const changed = withPart({ draft: {}, live: {} }, "text", { ...defaults.text, "home.hero.line1": "Changed" });
  expect(changed.draft.text).toEqual({ "home.hero.line1": "Changed" });
  expect(withPart(changed, "text", defaults.text).draft.text).toEqual({});
});
