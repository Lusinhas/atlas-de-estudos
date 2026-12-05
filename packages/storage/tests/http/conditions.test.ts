import { expect, setSystemTime, test } from "bun:test";
import { conditionalStatus } from "../../src/http";

const object = { httpEtag: '"42"', uploaded: new Date("2025-05-01T00:00:00.500Z") };
const date = object.uploaded.toUTCString();
const old = "Wed, 30 Apr 2025 23:59:59 GMT";

test("validators compare HTTP dates by second and implement tag precedence", () => {
  const cases: [Record<string, string>, number][] = [
    [{}, 200],
    [{ "if-none-match": '"other", W/"42"' }, 304],
    [{ "if-none-match": "*" }, 304],
    [{ "if-match": 'W/"42"' }, 412],
    [{ "if-match": '"other", "42"' }, 200],
    [{ "if-match": "*", "if-none-match": "*" }, 304],
    [{ "if-match": '"other"', "if-none-match": "*" }, 412],
    [{ "if-unmodified-since": old }, 412],
    [{ "if-modified-since": old }, 200],
    [{ "if-modified-since": date }, 304],
    [{ "if-unmodified-since": date }, 200],
    [{ "if-match": '"42"', "if-unmodified-since": old }, 200],
    [{ "if-none-match": '"old"', "if-modified-since": date }, 200],
    [{ "if-modified-since": "invalid" }, 200],
    [{ "if-modified-since": "Foo, 01 May 2025 00:00:00 GMT" }, 200],
    [{ "if-modified-since": "2099-01-01" }, 200],
    [{ "if-unmodified-since": "2000-01-01" }, 200],
    [{ "if-modified-since": "Thursday, 01-May-25 00:00:00 GMT" }, 304],
    [{ "if-modified-since": "Thu May  1 00:00:00 2025" }, 304],
    [{ "if-unmodified-since": "Mon, 31 Feb 2025 00:00:00 GMT" }, 200],
    [{ "if-unmodified-since": "Monday, 31-Feb-25 00:00:00 GMT" }, 200],
    [{ "if-unmodified-since": "Mon Feb 31 00:00:00 2025" }, 200],
    [{ "if-modified-since": "Tue, 30 Apr 2030 24:00:00 GMT" }, 200],
  ];

  for (const [headers, status] of cases) {
    expect(conditionalStatus(new Headers(headers), object)).toBe(status);
  }
});

test("RFC 850 dates use a rolling 50-year future limit", () => {
  setSystemTime(new Date("2025-01-01T00:00:00Z"));

  try {
    const check = (since: string) =>
      conditionalStatus(new Headers({ "if-modified-since": since }), object);

    expect(check("Tuesday, 01-Jan-75 00:00:00 GMT")).toBe(304);
    expect(check("Wednesday, 01-Jan-75 00:00:01 GMT")).toBe(200);
  } finally {
    setSystemTime();
  }
});
