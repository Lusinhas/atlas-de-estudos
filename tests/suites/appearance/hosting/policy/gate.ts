import type { Transfer } from "~/appearance/hosting/resources";
import { anonymous, json } from "./session";

export async function verifyRestriction(origin: string, transfer: Transfer = fetch) {
  await Promise.all([
    denied(origin, "/api/catalog", transfer),
    denied(origin, "/api/openapi.json", transfer),
    requireEntry(origin, transfer),
  ]);
}

async function denied(origin: string, path: string, transfer: Transfer) {
  const response = await anonymous(origin, path, transfer);
  if (response.status !== 401 || !json(response)) {
    await response.body?.cancel();
    throw new Error(`O acesso anônimo a ${path} deveria responder HTTP 401.`);
  }

  const data = await response.json();
  if (data?.error?.code !== "UNAUTHORIZED") {
    throw new Error(`O acesso anônimo a ${path} retornou um erro inesperado.`);
  }
}

async function requireEntry(origin: string, transfer: Transfer) {
  const response = await anonymous(origin, "/aulas", transfer);
  const location = response.headers.get("location");
  await response.body?.cancel();

  const target = location && new URL(location, origin);
  if (
    response.status !== 303 ||
    !target ||
    target.origin !== origin ||
    target.pathname !== "/" ||
    target.searchParams.get("conta") !== "entrar"
  ) {
    throw new Error("A biblioteca deveria encaminhar visitantes ao acesso no Início.");
  }
}
