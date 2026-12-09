import { expect, test } from "bun:test";
import worker from "~/application/server";
import { bindings } from "../support/requests";

const student = {
  authenticated: true,
  id: "aluna",
  username: "aluna",
  role: "student",
  pendingMfa: false,
  methods: [],
  registrationOpen: true,
  emailVerificationRequired: false,
  accessRequired: false,
};

function host() {
  const seen: string[] = [];
  const answered: string[] = [];
  let data: () => void = () => undefined;
  const requested = new Promise<void>((resolve) => {
    data = resolve;
  });
  const API = {
    async fetch(request: Request) {
      const path = new URL(request.url).pathname;
      seen.push(path);

      if (path === "/api/student/session") {
        await Promise.race([requested, Bun.sleep(1_000)]);
        answered.push(...seen);
        return Response.json(student);
      }

      if (path !== "/api/site") {
        data();
      }

      return new Response(null, { status: 404 });
    },
  };

  return { seen, answered, API };
}

function open(path: string, API: ReturnType<typeof host>["API"], cookie: string) {
  const request = new Request(new URL(path, "https://atlas.test"), {
    headers: { cookie },
  });

  return worker.fetch(request, { ...bindings, API });
}

test("a signed-in page asks for its data while the session is still checked", async () => {
  const { answered, API } = host();

  await open("/questoes/q1", API, "atlas_student_session=aluna");

  expect(answered).toContain("/api/questions/q1");
});

test("a visitor's page still waits for the session before reading data", async () => {
  const { answered, seen, API } = host();

  await open("/questoes/q1", API, "");

  expect(answered).not.toContain("/api/questions/q1");
  expect(seen).toContain("/api/questions/q1");
});
