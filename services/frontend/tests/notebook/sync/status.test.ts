import { afterEach, beforeEach, expect, jest, test } from "bun:test";
import { describe } from "~/features/notebook/live/label";
import { readStatus, setStatus } from "~/features/notebook/sync";
import { type SyncNote, syncEvent } from "~/ui/header";

const notes: SyncNote[] = [];

beforeEach(() => {
  const target = new EventTarget();
  target.addEventListener(syncEvent, (event) => {
    notes.push((event as CustomEvent<SyncNote>).detail);
  });
  Object.assign(globalThis, { window: target });
});

afterEach(() => {
  setStatus({
    phase: "waiting",
    live: false,
    lastSyncAt: undefined,
    notice: undefined,
  });
  Reflect.deleteProperty(globalThis, "window");
  notes.length = 0;
  jest.useRealTimers();
});

test("o estado só pede atenção sem conexão, com o caderno cheio ou na troca demorada", () => {
  expect(describe({ phase: "synced", live: true })).toEqual({
    icon: "success",
    label: "Sincronizado em tempo real",
    attention: false,
  });
  expect(describe({ phase: "offline", live: true })).toMatchObject({
    label: "Sem conexão — as mudanças serão enviadas depois",
    attention: true,
  });
  expect(describe({ phase: "full", live: true })).toMatchObject({
    label: "Caderno cheio — remova registros para sincronizar",
    attention: true,
  });
  expect(describe({ phase: "waiting", live: false })).toMatchObject({
    label: "Conectando ao caderno da sua conta",
    attention: false,
  });
  expect(describe({ phase: "syncing", live: false })).toMatchObject({
    attention: false,
  });
  expect(describe({ phase: "syncing", live: false, slow: true })).toMatchObject({
    label: "Sincronizando…",
    attention: true,
  });
  expect(
    describe({ phase: "synced", live: false, lastSyncAt: "2026-07-01T13:05:00Z" })
      .label,
  ).toMatch(/^Sincronizado com sua conta às \d\d:\d\d$/);
});

test("o aviso do servidor sobre o cursor vencido aparece no estado", () => {
  const notice = "Este aparelho ficou muito tempo sem sincronizar.";

  expect(describe({ phase: "synced", live: true, notice })).toEqual({
    icon: "alert",
    label: notice,
    attention: true,
  });
  expect(describe({ phase: "offline", live: false, notice }).label).toStartWith(
    "Sem conexão",
  );
});

test("o menu da conta recebe o mesmo texto do estado de cada mudança", () => {
  setStatus({ phase: "offline" });
  setStatus({ phase: "synced", live: true });

  expect(notes).toEqual([
    { tone: "attention", label: "Sem conexão — as mudanças serão enviadas depois" },
    { tone: "calm", label: "Sincronizado em tempo real" },
  ]);
  expect(notes.at(-1)?.label).toBe(describe(readStatus()).label);
});

test("a troca demorada vira Sincronizando… só depois da espera", () => {
  jest.useFakeTimers();
  setStatus({ phase: "syncing", live: false });
  jest.advanceTimersByTime(799);

  expect(readStatus().slow).toBeFalsy();
  expect(notes.at(-1)?.tone).toBe("calm");

  jest.advanceTimersByTime(1);

  expect(readStatus().slow).toBe(true);
  expect(notes.at(-1)).toEqual({ tone: "attention", label: "Sincronizando…" });

  setStatus({ phase: "synced", lastSyncAt: "2026-07-01T13:05:00Z" });

  expect(readStatus().slow).toBe(false);
  expect(notes.at(-1)?.tone).toBe("calm");
});
