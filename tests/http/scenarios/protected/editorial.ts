import assert from "node:assert/strict";

import { records } from "../../editor/index.ts";
import { adminPassword } from "../../fixtures/index.ts";
import { type Client, error, json } from "../protocol/index.ts";

const loginPath = "/api/admin/login";
const sessionPath = "/api/admin/me";
const logoutPath = "/api/admin/logout";

export async function editorial(api: Client, origin: string) {
  const body = JSON.stringify({ username: "editor-teste", password: adminPassword });

  await error(await api(sessionPath), 401);
  await error(
    await api(loginPath, {
      method: "POST",
      headers: {
        origin: "https://different.example",
        "content-type": "application/json",
      },
      body,
    }),
    403,
  );

  const login = await api(loginPath, {
    method: "POST",
    headers: { origin, "content-type": "application/json" },
    body,
  });
  const session = await json<{ admin: { id: string }; csrfToken: string }>(login);
  assert.equal(session.admin.id, "test-admin");

  const cookies = login.headers.getSetCookie();
  const cookie = cookies.map((value) => value.split(";")[0]).join("; ");

  const headers = { cookie, origin, "x-csrf-token": session.csrfToken };

  const head = await api(sessionPath, { method: "HEAD", headers: { cookie } });
  assert.equal(head.status, 200);
  assert.equal(await head.text(), "");

  await editHints(api, headers);
  await records(api, headers);
  await logout(api, origin, cookies, cookie, session.csrfToken);
}

async function editHints(api: Client, headers: Record<string, string>) {
  const hints = ["Observe as medidas dos lados."];
  const edited = await api("/api/admin/questions/test-q-new", {
    method: "PATCH",
    headers: { ...headers, "content-type": "application/json" },
    body: JSON.stringify({ metadata: { hints } }),
  });
  const receipt = await json<{ metadata: { hints: string[] } }>(edited);
  const question = await json<{ hints: string[] }>(
    await api("/api/questions/test-q-new"),
  );

  assert.deepEqual(receipt.metadata.hints, hints);
  assert.deepEqual(question.hints, hints);
}

async function logout(
  api: Client,
  origin: string,
  cookies: string[],
  cookie: string,
  csrfToken: string,
) {
  const session = cookies.find((value) => value.startsWith("atlas_admin_session="));
  assert.match(session ?? "", /HttpOnly/);
  assert.match(session ?? "", /SameSite=Strict/);
  assert.ok(cookies.some((value) => value.startsWith("atlas_admin_csrf=")));

  const active = await json<{ admin: { id: string } }>(
    await api(sessionPath, { headers: { cookie } }),
  );
  assert.equal(active.admin.id, "test-admin");
  const denied = await api(logoutPath, { method: "POST", headers: { cookie, origin } });
  await error(denied, 403);

  const done = await api(logoutPath, {
    method: "POST",
    headers: { cookie, origin, "x-csrf-token": csrfToken },
  });
  assert.equal((await json<{ loggedOut: boolean }>(done)).loggedOut, true);
  await error(await api(sessionPath, { headers: { cookie } }), 401);
}
