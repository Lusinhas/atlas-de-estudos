import { expect, test } from "bun:test";

import { retrieve } from "../../src/data/catalog";
import { intercept } from "../render/requests";

test("temporary reads preserve the GET query and signal", async () => {
  const request = new AbortController();
  const calls: Array<[string, string, boolean]> = [];
  const mock = intercept(async (path, options) => {
    const sameSignal = options?.signal === request.signal;
    calls.push([String(path), options?.method ?? "GET", sameSignal]);

    if (calls.length === 1) {
      return new Response(null, { status: 503 });
    }

    return Response.json({ course: "matematica" });
  });
  const query = new URLSearchParams([["area", "uma"], ["area", "outra"]]);
  const call: [string, string, boolean] = [
    "/api/cursos/matematica?area=uma&area=outra",
    "GET",
    true,
  ];

  try {
    expect(await retrieve("/cursos/matematica", query, request)).toEqual({
      course: "matematica",
    });
    expect(calls).toEqual([call, call]);
  } finally {
    mock.mockRestore();
  }
});

test("network interruptions can recover and persistent failures stop", async () => {
  let available = false;
  const mock = intercept(async () => {
    if (!available) {
      available = true;
      throw new TypeError("Network connection lost");
    }

    return Response.json("curso");
  });

  try {
    expect(await retrieve("/cursos/matematica")).toBe("curso");
    expect(mock).toHaveBeenCalledTimes(2);
    mock.mockClear();
    mock.mockResolvedValue(new Response(null, { status: 502 }));
    await expect(retrieve("/cursos/matematica")).rejects.toMatchObject({ status: 502 });
    expect(mock).toHaveBeenCalledTimes(2);
  } finally {
    mock.mockRestore();
  }
});

test("a rejected request and a cancelled navigation do not retry", async () => {
  const controller = new AbortController();
  const mock = intercept(async (path) => {
    if (path === "/api/cursos/ausente") {
      return new Response(null, { status: 404 });
    }

    controller.abort();
    throw new TypeError("Fetch aborted");
  });

  try {
    await expect(retrieve("/cursos/ausente")).rejects.toMatchObject({ status: 404 });
    expect(mock).toHaveBeenCalledTimes(1);
    mock.mockClear();
    await expect(retrieve("/cursos/matematica", undefined, controller)).rejects
      .toMatchObject({ name: "AbortError" });
    expect(mock).toHaveBeenCalledTimes(1);
  } finally {
    mock.mockRestore();
  }
});
