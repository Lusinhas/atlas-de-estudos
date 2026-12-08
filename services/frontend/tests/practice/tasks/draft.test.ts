import { expect, test } from "bun:test";
import type { Paper } from "~/features/writing/draft/saving";
import { draftState, stateLabel, wordCount } from "~/features/writing/draft/status";

const paper: Paper = {
  text: "Convocamos os moradores",
  saved: "Convocamos os moradores",
  at: null,
  saving: false,
  failed: false,
  unavailable: false,
};

test("the draft state follows loading, typing, saving and failures", () => {
  expect(draftState({ ...paper, saved: null })).toBe("loading");
  expect(draftState({ ...paper, unavailable: true })).toBe("unavailable");
  expect(draftState({ ...paper, text: "Convocamos" })).toBe("changed");
  expect(draftState({ ...paper, text: "Convocamos", failed: true })).toBe("failed");
  expect(draftState({ ...paper, saving: true })).toBe("saving");
  expect(draftState(paper)).toBe("saved");
  expect(draftState({ ...paper, text: " ", saved: " " })).toBe("blank");
});

test("the saved label shows the time of the last automatic save", () => {
  const at = new Date(2030, 0, 2, 17, 7).getTime();

  expect(stateLabel("saved", at)).toBe("Salvo neste navegador às 17:07");
  expect(stateLabel("saved", null)).toBe("Salvo neste navegador");
  expect(stateLabel("changed", at)).toBe("Alterações não salvas");
  expect(wordCount("uma")).toBe("1 palavra");
  expect(wordCount(" duas   palavras ")).toBe("2 palavras");
});
