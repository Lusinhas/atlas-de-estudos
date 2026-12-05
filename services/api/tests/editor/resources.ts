import { adminAuditListDtoSchema } from "@atlas/core";
import { z } from "zod";
import { type Client, confirm } from "../fixtures";
import { login } from "../fixtures/credentials";
import { assetResponse, essayResponse } from "../fixtures/schemas";
import { courses, exams } from "../public/seed";
import { editorialSearch } from "../search";
import { audit } from "./audit";

const page = z.object({ total: z.int(), items: z.array(z.object({ id: z.uuid() })) });

export async function resources(client: Client) {
  await client.json("admin/audit?busca=Importa%C3%A7%C3%A3o", "GET", undefined, 401);
  await login(client);
  await courses(client);
  const { exam } = await exams(client);
  const lesson = await client.read(page, "admin/lessons?q=rbitas");
  const id = lesson.items[0]?.id;
  confirm(id, "Título localizado por fragmento");
  await exact(client, "lessons", id);
  await exact(client, "exams", exam);

  const essay = await client.read(
    essayResponse,
    "admin/essays",
    "POST",
    {
      slug: "nova",
      title: "Nova",
      theme: "Cidade",
      year: 2026,
      context: [],
    },
    201,
  );
  await exact(client, "essays", essay.essay.id);
  const form = new FormData();
  form.append(
    "file",
    new Blob(["%PDF-1.7\nmaterial"], { type: "application/pdf" }),
    "leitura.pdf",
  );
  const { asset } = await client.read(assetResponse, "admin/assets", "POST", form, 201);
  await exact(client, "assets", asset.id);

  const entries = await client.read(
    adminAuditListDtoSchema,
    `admin/audit?q=${asset.id}`,
  );
  const entry = entries.items[0];
  confirm(
    entry?.resourceId === asset.id && entries.total === 1,
    "Auditoria por recurso",
  );
  await exact(client, "audit", entry.id);
  const actions = await client.read(
    adminAuditListDtoSchema,
    "admin/audit?search=create",
  );
  confirm(actions.total >= 2, "Auditoria pela ação registrada");

  await audit(client);
  await editorialSearch(client, exam);
}

async function exact(client: Client, type: string, id: string) {
  const found = await client.read(page, `admin/${type}?q=${id.toUpperCase()}`);

  confirm(found.total === 1 && found.items[0]?.id === id, `UUID de ${type}`);
}
