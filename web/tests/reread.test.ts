import { expect, it } from "bun:test";
import { readAfterEdits } from "../src/lib/utils/reread";

it("reads again when a change was made while the answer was on its way", async () => {
  let edits = 0;
  let held = "before";
  let reads = 0;
  const answer = await readAfterEdits(
    async () => {
      reads += 1;
      const read = held;
      await Promise.resolve();
      if (reads === 1) {
        held = "after";
        edits += 1;
      }
      return read;
    },
    () => edits,
  );
  expect(answer).toBe("after");
  expect(reads).toBe(2);
});

it("reads once when nothing changed", async () => {
  let reads = 0;
  await readAfterEdits(
    async () => {
      reads += 1;
    },
    () => 0,
  );
  expect(reads).toBe(1);
});
