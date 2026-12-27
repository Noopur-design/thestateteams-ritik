import { expect, test } from "vitest";
import { homeOrder, sections, withNewSections } from "@/lib/cms/sections";

test("a saved order gets the sections that were added later", () => {
  expect(withNewSections([])).toEqual(homeOrder);
  expect(withNewSections(homeOrder)).toEqual(homeOrder);
  const mine = homeOrder.toReversed();
  expect(withNewSections(mine)).toEqual(mine);
  const missing = homeOrder[1];
  const restored = withNewSections(homeOrder.filter((id) => id !== missing));
  expect(restored).toEqual(homeOrder);
  // It stands before the section that follows it in the first order, wherever that one is now
  expect(withNewSections(mine.filter((id) => id !== missing)).indexOf(missing)).toBe(mine.indexOf(homeOrder[2]));
  expect(new Set(withNewSections(["home.reviews"])).size).toBe(homeOrder.length);
});

test("every section of the home page has a name in the panel, and no id is used twice", () => {
  const ids = sections.map(({ id }) => id);
  expect(new Set(ids).size).toBe(ids.length);
  for (const id of homeOrder) expect(ids).toContain(id);
});
