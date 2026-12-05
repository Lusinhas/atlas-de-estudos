import type { Field } from "./types";

export const title: Field = {
  key: "title",
  label: "Título",
  kind: "string",
  required: true,
  limit: 240,
};
export const year: Field = {
  key: "year",
  label: "Ano",
  kind: "number",
  required: true,
};
export const slug: Field = {
  key: "slug",
  label: "Identificador de URL",
  kind: "string",
  required: true,
  limit: 100,
};

export const institution: Field = {
  key: "institutionId",
  label: "Instituição",
  kind: "option",
  options: "/institutions",
};
