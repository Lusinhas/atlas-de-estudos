import type { Client } from "../fixtures";
import { login } from "../fixtures/credentials";
import { expired } from "./expiry";
import { renewal, rotation } from "./lifecycle";

export async function sessions(client: Client) {
  await login(client);
  await renewal(client);
  await rotation(client);
  await expired(client);
}
