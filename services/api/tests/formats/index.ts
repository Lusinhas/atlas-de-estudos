import type { Client } from "../fixtures";
import { fixture } from "./fixture";
import { guards } from "./guards";
import { reading } from "./reading";

export async function formats(client: Client) {
  const sample = await fixture(client);

  await reading(client, sample);
  await guards(client, sample);
}
