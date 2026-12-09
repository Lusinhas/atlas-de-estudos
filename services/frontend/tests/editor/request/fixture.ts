import worker from "~/application/server";
import { bindings } from "../../support/requests";

export function team(status = 200) {
  const paths: string[] = [];
  const API = {
    async fetch(request: Request) {
      const path = new URL(request.url).pathname;
      paths.push(path);
      if (path === "/api/student/session") {
        return Response.json({
          authenticated: false,
          accessRequired: false,
          pendingMfa: false,
          registrationOpen: false,
          emailVerificationRequired: false,
          methods: [],
        });
      }

      if (path === "/api/admin/me") {
        return Response.json(
          { csrfToken: "mock", admin: { role: "admin" } },
          { status },
        );
      }

      return Response.json({ items: [], item: { number: 1, choices: [] } });
    },
  };
  return {
    paths,
    get: (path: string) =>
      worker.fetch(new Request(new URL(path, "https://atlas.test")), {
        ...bindings,
        API,
      }),
  };
}
