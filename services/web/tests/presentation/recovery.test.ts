import { expect, test } from "bun:test";

import { recoverPicture } from "../../src/ui/art/stickers";

const source = "https://example.org/art.png";
const fallback = "/art/sections/questions.webp";

test("an external illustration that failed before hydration recovers only once", () => {
  let assignments = 0;
  let current = source;
  const image = {
    hidden: false,
    complete: false,
    naturalWidth: 0,
    dataset: { fallback },
    getAttribute: () => current,
    set src(url: string) {
      current = url;
      assignments++;
    },
  };

  const recover = () => recoverPicture(image as unknown as HTMLImageElement);

  recover();
  expect(current).toBe(source);

  image.complete = true;
  image.naturalWidth = 512;
  recover();
  expect(current).toBe(source);

  image.naturalWidth = 0;
  recover();
  recover();

  expect(current).toBe(fallback);
  expect(assignments).toBe(1);
  expect(image.hidden).toBe(true);
});
