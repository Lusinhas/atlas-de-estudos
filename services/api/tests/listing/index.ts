import type { Client } from "../fixtures";
import { login } from "../fixtures/credentials";
import { lessons } from "./lessons";
import { questions } from "./questions";

export { institutions } from "./institutions";
export { navigation } from "./navigation";

export async function listings(client: Client) {
  await login(client);
  await lessons(client);
  await questions(client);
}
