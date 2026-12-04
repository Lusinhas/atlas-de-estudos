import { expect, test } from "bun:test";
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
  ];

  for (const [headers, status] of cases) {
    expect(conditionalStatus(new Headers(headers), object)).toBe(status);
  }
});
