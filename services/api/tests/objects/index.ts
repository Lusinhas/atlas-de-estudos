import type { Client } from "../fixtures";
import { login } from "../fixtures/credentials";
import { interruptions } from "./interruptions";
import { legacyObject } from "./legacy";
import { publication } from "./publication";

export async function generations(client: Client) {
  await login(client);
  await publication(client);
  await legacyObject(client);
}

export async function retries(client: Client) {
  await login(client);
  await interruptions(client);
}
