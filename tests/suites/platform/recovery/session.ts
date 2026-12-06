import { expect } from "bun:test";

import { editor, exam, question } from "~/platform/fixtures";
import { localOrigin } from "~/platform/hosting/local";

const admin = "/api/admin";
export const planPath = `${admin}/export/plan`;
export const importPath = `${admin}/import`;

export class Session {
  readonly origin: string;
  readonly headers: Headers;

  constructor(origin: string, headers = new Headers()) {
    this.origin = localOrigin(origin);
    this.headers = headers;
  }

  async login(password: string) {
    const response = await this.request(`${admin}/login`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ username: editor, password }),
    });
    const { csrfToken } = await json<{ csrfToken: string }>(response);

    expect(csrfToken).toBeTruthy();
    this.headers.set("x-csrf-token", csrfToken);
    this.headers.set(
      "cookie",
      response.headers
        .getSetCookie()
        .map((value) => value.split(";")[0])
        .join("; "),
    );
    return this;
  }

  request(path: string, init?: RequestInit) {
    const url = new URL(path, this.origin);

    if (!path.startsWith("/") || url.origin !== this.origin) {
      throw new Error(`Endereço de transferência fora da origem local: ${path}`);
    }

    const headers = new Headers(this.headers);
    headers.set("origin", this.origin);

    for (const [name, value] of new Headers(init?.headers)) {
      headers.set(name, value);
    }

    return fetch(url, { ...init, headers, redirect: "error" });
  }

  upload(filename: string, file: Blob) {
    const body = new FormData();
    body.set("file", file, filename);

    return this.request(importPath, { method: "POST", body });
  }
}

export async function json<T>(response: Response): Promise<T> {
  const text = await response.text();
  expect(response.status, `${new URL(response.url).pathname}: ${text}`).toBe(200);

  return JSON.parse(text) as T;
}

export async function comparePublicMaterial(origin: Session, destination: Session) {
  const paths = [
    "/api/courses/matematica",
    "/api/lessons/matematica/unidades",
    `/api/exams/${exam}`,
    `/api/questions/${question}?examId=${exam}`,
    "/api/training/matematica",
    "/api/essays/espaco",
  ];

  for (const path of paths) {
    const expected = await json(await origin.request(path));
    const restored = await json(await destination.request(path));
    expect(restored, path).toEqual(expected);
  }
}
