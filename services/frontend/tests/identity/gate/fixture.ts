import worker from "~/application/server";
import { bindings } from "../../support/requests";

export const guest = {
  authenticated: false,
  pendingMfa: false,
  methods: [],
  registrationOpen: false,
  emailVerificationRequired: false,
  accessRequired: true,
};

export const origin = "https://atlas.test";

export const identity = {
  name: "Atlas de Estudos",
  shortName: "Atlas",
  icon: null,
  version: "1",
};

export function host(student: object, extra: Record<string, object> = {}) {
  const requests: { path: string; cookie: string | null }[] = [];
  const replies: Record<string, object> = { ...extra, "/api/student/session": student };
  const API = {
    async fetch(request: Request) {
      const path = new URL(request.url).pathname;
      requests.push({ path, cookie: request.headers.get("cookie") });
      return path in replies
        ? Response.json(replies[path])
        : new Response(null, { status: 404 });
    },
  };

  return {
    requests,
    get(path: string, cookie = "") {
      return worker.fetch(
        new Request(new URL(path, "https://atlas.test"), { headers: { cookie } }),
        { ...bindings, API },
      );
    },
  };
}
