/**
 * @see https://bun.com/docs/test/writing
 */
import { expect, test } from "bun:test";
import { initials } from "@/lib/initials";

test("takes the first letters of the first two words", () => {
  expect(initials(" anna  maria kowalska ")).toBe("AM");
});

test("takes one letter of an email", () => {
  expect(initials("someone@example.com")).toBe("S");
});

test("keeps letters outside the basic plane whole", () => {
  expect(initials("𐐨lpha")).toBe("𐐀");
});
