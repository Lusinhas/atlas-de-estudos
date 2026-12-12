import { forward } from "~/platform/probe/checks";

export const credentials = { email: "student@example.invalid", password: "fixture" };
export const cookie = `atlas_student_session=${"a".repeat(64)}`;

const restricted = /^\/(?:aulas|caderno|api)(?:\/|$)/;

export class StudentDouble {
  readonly calls: string[] = [];
  role = "student";
  pendingMfa = false;
  redirectLogin = false;
  valid = true;
  private readonly server: ReturnType<typeof Bun.serve>;

  constructor(
    private readonly origin: string,
    private readonly session: string,
  ) {
    this.server = Bun.serve({
      hostname: "127.0.0.1",
      port: 0,
      fetch: (request) => this.answer(request),
    });
  }

  get address() {
    return this.server.url.origin;
  }

  stop() {
    return this.server.stop(true);
  }

  private answer(request: Request) {
    const path = new URL(request.url).pathname;
    const authenticated = request.headers.get("cookie") === cookie;
    this.calls.push(`${request.method} ${path}`);

    if (path === "/api/student/session") {
      return this.status(authenticated);
    }

    if (path === "/api/student/login") {
      return this.login(request, authenticated);
    }

    if (path === "/api/student/logout") {
      this.valid &&= authenticated && request.method === "POST";
      return Response.json({ ok: true });
    }

    return this.proxy(request, path, authenticated);
  }

  private status(authenticated: boolean) {
    return Response.json({
      accessRequired: true,
      authenticated: authenticated && !this.pendingMfa,
      pendingMfa: this.pendingMfa,
      role: this.role,
      methods: this.pendingMfa ? ["totp"] : [],
    });
  }

  private async login(request: Request, authenticated: boolean) {
    if (this.redirectLogin) {
      return Response.redirect(new URL("/aulas", request.url), 303);
    }

    const body = await request.json();
    this.valid &&=
      request.method === "POST" &&
      !authenticated &&
      request.headers.get("origin") === this.address &&
      body.email === credentials.email &&
      body.password === credentials.password;

    return Response.json({}, { headers: { "set-cookie": `${cookie}; HttpOnly` } });
  }

  private proxy(request: Request, path: string, authenticated: boolean) {
    const protectedPath = restricted.test(path);
    this.valid &&= request.method === "GET" && authenticated === protectedPath;

    return forward(
      new URL(path, this.origin),
      undefined,
      authenticated ? this.session : "",
    );
  }
}
