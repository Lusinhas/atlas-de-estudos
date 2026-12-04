import { z } from "zod";

export const text = z.string();
export const key = text.min(1);
export const nullable = text.nullish();
export const quantity = z.int().nonnegative();
export const metadata = z.record(text, z.unknown());

export const relative = key.refine((value) => {
  const segments = value.split("/");

  return (
    !/[\\:\p{Cc}]/u.test(value) &&
    segments.every((part) => part && part !== "." && part !== "..")
  );
}, "Caminho relativo inválido.");
