import worker from "~/application/server";
import { bindings } from "../../support/requests";

export const origin = "https://atlas.test";
export const icon = {
  key: "c0ffee",
  url: "/api/site/icon/c0ffee.png",
  width: 512,
  height: 512,
};
export const identity = {
  name: "Cursinho Popular da Vila",
  shortName: "Cursinho",
  icon,
  version: "4",
};
export const visitor = {
  authenticated: false,
  pendingMfa: false,
  methods: [],
  registrationOpen: true,
  emailVerificationRequired: false,
  accessRequired: false,
};

export async function page(path: string) {
  const API = {
    async fetch(request: Request) {
      const route = new URL(request.url).pathname;
      const replies: Record<string, object> = {
        "/api/site": identity,
        "/api/student/session": visitor,
      };

      return route in replies
        ? Response.json(replies[route])
        : new Response(null, { status: 404 });
    },
  };
  const response = await worker.fetch(new Request(new URL(path, origin)), {
    ...bindings,
    API,
  });

  return { response, html: await response.text() };
}

export function mentions(html: string) {
  const text = [...html.matchAll(/>([^<]+)</g)].map(([, value]) => value);
  const labels = [...html.matchAll(/(?:aria-label|content|alt)="([^"]*)"/g)].map(
    ([, value]) => value,
  );

  return [...text, ...labels].filter((value) => /\bAtlas\b/.test(value));
}
