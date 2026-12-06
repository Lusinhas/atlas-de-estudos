import { expect, test } from "bun:test";
import { compareMotion } from ".";

function trace(times: number[], samples: number[]) {
  return { times, tracks: [{ target: "section", property: "height", samples }] };
}

test("preserva valores medidos quando apenas uma animação tem prazo intermediário", () => {
  const original = trace([0, 80, 160], [0, 93.75, 100]);
  const extra = trace([0, 40, 80, 160], [0, 68.36, 93.75, 100]);
  expect(compareMotion(original, extra)).toEqual([]);
  expect(compareMotion(extra, original)).toEqual([]);
  expect(compareMotion(original, trace(extra.times, [0, 116, 93.75, 100]))).not.toEqual(
    [],
  );
  expect(compareMotion(extra, trace(extra.times, [0, 60, 93.75, 100]))).not.toEqual([]);
});

test("mantém separadas as curvas de links do cabeçalho e do rodapé", () => {
  const track = {
    target: "a",
    property: "backgroundColor[0]",
    duration: 135,
    samples: [0, 90, 183],
  };
  const times = [0, 80, 135];
  const result = compareMotion(
    { times, tracks: [{ ...track, landmark: "footer" }] },
    { times, tracks: [{ ...track, landmark: "header" }] },
  );
  expect(result).toHaveLength(2);
  expect(result[0]).toContain("ausente na candidata: footer · a");
  expect(result[1]).toContain("adicional na candidata: header · a");
});
