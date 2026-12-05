import { type Client, confirm } from "../fixtures";
import { apply, archive, key, pause, writeLegacy } from "./fixture";

export async function publication(client: Client) {
  const { asset } = await writeLegacy(client);
  const blob = await archive(client);
  const deletion = pause(client, "delete");
  const first = deletion.route.json(`admin/assets/${asset.id}`, "DELETE");
  await deletion.entered;
  const retry = pause(client, "delete");
  const second = retry.route.json(`admin/assets/${asset.id}`, "DELETE");
  await retry.entered;

  await apply(client, blob);
  deletion.release();
  await first;
  const blocked = await client.env.DB.prepare(
    "SELECT retired FROM asset_generations WHERE key=?",
  )
    .bind(key)
    .first<string>("retired");
  confirm(blocked === key, "Segunda exclusão mantém a reserva da chave antiga");

  retry.release();
  await second;
  confirm(!(await client.env.R2.head(key)), "O objeto anterior foi apagado");
  const path = asset.url.slice(5);
  confirm(
    (await client.call(path, "HEAD")).status === 200,
    "Metadados da nova geração",
  );
  confirm(
    (await (await client.call(path)).text()).startsWith("%PDF"),
    "Leitura após exclusão tardia",
  );
  client.headers.set("range", "bytes=0-3");
  confirm(
    (await (await client.call(path)).text()) === "%PDF",
    "Intervalo na chave pública",
  );
  client.headers.delete("range");

  const legacy = await archive(client, true);
  const latest = await archive(client);
  await client.json(`admin/assets/${asset.id}`, "DELETE");
  await apply(client, legacy);
  confirm(
    (await client.call(path, "HEAD")).ok,
    "Reimportação do pacote antigo com a geração atual",
  );
  const stored = await client.env.DB.prepare("SELECT id FROM assets WHERE key=?")
    .bind(key)
    .first<string>("id");
  confirm(stored, "Identificador da restauração antiga");
  await client.json(`admin/assets/${stored}`, "DELETE");
  await apply(client, latest);
  confirm(
    (await client.call(path, "HEAD")).ok,
    "Exportadores leem os bytes registrados",
  );
}
