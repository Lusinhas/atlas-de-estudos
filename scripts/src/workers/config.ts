import { resolve } from "node:path";

export const root = Bun.fileURLToPath(new URL("../../../", import.meta.url));

type StaticFiles = {
  directory: string;
  binding: string;
  html_handling?:
    | "none"
    | "auto-trailing-slash"
    | "force-trailing-slash"
    | "drop-trailing-slash";
};

type Descriptor = {
  main: string;
  name: string;
  compatibility_date: string;
  compatibility_flags?: string[];
  assets?: StaticFiles;
  d1_databases?: { database_name: string; database_id?: string }[];
  r2_buckets?: { bucket_name: string }[];
  durable_objects?: { bindings: { name: string; class_name: string }[] };
};

export async function configFor(name: "frontend" | "backend") {
  const folder = resolve(root, "services", name);
  const path = resolve(folder, "wrangler.jsonc");
  const parsed = Bun.JSONC.parse(await Bun.file(path).text());

  if (
    !parsed ||
    typeof parsed !== "object" ||
    !("main" in parsed) ||
    !("name" in parsed)
  ) {
    throw new Error(`Configuração de Worker inválida em ${path}.`);
  }

  const value = parsed as Descriptor;

  return { folder, path, value };
}

export function studentPolicyBindings() {
  const names = [
    "ATLAS_STUDENT_REGISTRATION_OPEN",
    "ATLAS_STUDENT_ACCESS_REQUIRED",
    "ATLAS_STUDENT_EMAIL_VERIFICATION_REQUIRED",
  ];
  const bindings: Record<string, string> = {};

  for (const name of names) {
    const value = Bun.env[name];
    if (value !== undefined) {
      bindings[name] = value;
    }
  }

  return bindings;
}
