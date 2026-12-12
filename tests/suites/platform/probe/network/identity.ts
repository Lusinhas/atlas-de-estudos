import { accessFailure, readyStudent, request, sessionCookie } from "./request";

export interface Credentials {
  email?: string;
  password?: string;
}

type State = "ready" | "restricted" | "configuration" | "failed";

export class ProbeIdentity {
  private session?: string;

  constructor(
    private readonly address: string,
    private readonly signal: AbortSignal,
  ) {}

  get header() {
    return this.session;
  }

  get signedIn() {
    return Boolean(this.session);
  }

  async start(credentials: Credentials): Promise<State> {
    const { email, password } = credentials;
    if (Boolean(email) !== Boolean(password)) {
      return "configuration";
    }

    const response = await this.send("session");
    if (!response.ok) {
      await response.body?.cancel();
      return response.status === 404 ? "ready" : "failed";
    }

    const policy = await response.json();
    if (policy.accessRequired === false) {
      return email && password ? this.authenticate(email, password) : "ready";
    }

    if (policy.accessRequired !== true) {
      return "failed";
    }

    if (!email || !password) {
      return "restricted";
    }

    return this.authenticate(email, password);
  }

  async close() {
    if (this.session) {
      const response = await this.send("logout", {}, AbortSignal.timeout(4000));
      await response.body?.cancel();
      if (!response.ok) {
        throw new Error("Não foi possível encerrar a sessão da sonda.");
      }
    }
  }

  private async authenticate(email: string, password: string): Promise<State> {
    const response = await this.send("login", { email, password });
    this.session = sessionCookie(response);

    await response.body?.cancel();
    if (!response.ok || !this.session) {
      return accessFailure(response.status);
    }

    const status = await this.send("session");
    if (!status.ok) {
      await status.body?.cancel();
      return accessFailure(status.status);
    }

    return readyStudent(await status.json()) ? "ready" : "configuration";
  }

  private send(
    path: "session" | "login" | "logout",
    body?: object,
    signal = this.signal,
  ) {
    return request(this.address, path, signal, this.session, body);
  }
}
