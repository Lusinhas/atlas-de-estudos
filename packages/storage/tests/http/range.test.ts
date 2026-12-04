import { expect, test } from "bun:test";
import { byteRange } from "../../src/http";

const object = {
  size: 8,
  httpEtag: '"42"',
  uploaded: new Date("2025-05-01T00:00:00Z"),
};

test("byte ranges clamp to size and ignore unsupported forms", () => {
  const parse = (range: string, size = object.size) =>
    byteRange(new Headers({ range }), { ...object, size });

  expect(parse("bytes=0-0")).toEqual({ offset: 0, length: 1 });
  expect(parse("bytes=3-")).toEqual({ offset: 3, length: 5 });
  expect(parse("bytes=3-999")).toEqual({ offset: 3, length: 5 });
  expect(parse("bytes=-2")).toEqual({ offset: 6, length: 2 });
  expect(parse("bytes=-99999999999999999999")).toEqual({ offset: 0, length: 8 });
  expect(parse("bytes=8-9")).toBeNull();
  expect(parse("bytes=0-1", 0)).toBeNull();
  expect(parse("bytes=-0")).toBeNull();
  expect(parse("bytes=-")).toBeUndefined();
  expect(parse("bytes=0-1,2-3")).toBeUndefined();
  expect(parse("rows=0-2")).toBeUndefined();
});

test("If-Range requires an exact date or a strong tag", () => {
  const parse = (validator: string) => {
    const headers = new Headers({ range: "bytes=0-0", "if-range": validator });

    return byteRange(headers, object);
  };

  expect(parse(object.httpEtag)).toEqual({ offset: 0, length: 1 });
  expect(parse(object.uploaded.toUTCString())).toEqual({ offset: 0, length: 1 });
  expect(parse('W/"42"')).toBeUndefined();
  expect(parse('"other"')).toBeUndefined();
});
