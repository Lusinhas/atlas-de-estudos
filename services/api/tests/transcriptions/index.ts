import { type Client, confirm } from "../fixtures";
import { login } from "../fixtures/credentials";
import { catalog } from "./catalog";
import { editing } from "./editing";
import { seed } from "./seed";

export async function transcriptions(client: Client) {
  const sample = await seed(client);

  await catalog(client, sample);
  await login(client);
  const raw = await client.json(`admin/questions/${sample.ids[1]}`);
  confirm(JSON.stringify(raw).includes("marcador sigiloso"), "Editor vê a fonte bruta");
  const essay = await client.json(`admin/essays/${sample.essays[1]}`);
  confirm(JSON.stringify(essay).includes("marcador de apoio"), "Editor vê a proposta");
  await editing(client, sample);
}
