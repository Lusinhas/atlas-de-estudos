import { archiveSections, orderedArchiveFiles } from "@atlas/authoring";
import { type LegacyEntry, legacyArchive } from "../legacy";
import { directory } from "./directory";
import { identify } from "./identity";
import { member } from "./local";
import { malformed } from "./reader";

const numbered = /^atlas-(\d{5,})-([a-z_]+)\.tar\.gz$/;
const sections: readonly string[] = archiveSections;

export async function archiveSelection(files: File[], signal: AbortSignal) {
  if (!files.length) {
    return [];
  }

  const file = files[0];

  if (files.length !== 1 || !file || !/\.zip$/i.test(file.name)) {
    return orderedArchiveFiles(files);
  }

  const { start, entries } = await directory(file, signal);
  const sorted = entries.sort((a, b) => a.local - b.local);
  const legacy = entries.some(
    ({ name }) => name.replace(/^\.\//, "") === "manifest.json",
  );
  const seen = new Set<string>();
  const volumes: File[] = [];
  const originals: LegacyEntry[] = [];

  if (!legacy && sorted[0]?.local !== 0) {
    malformed();
  }

  for (const [index, entry] of sorted.entries()) {
    checkName(entry.name, legacy, seen);
    const limit = sorted[index + 1]?.local ?? start;
    const payload = await member(file, entry, limit, signal, legacy);

    if (legacy) {
      originals.push({
        name: entry.name.replace(/^\.\//, ""),
        size: entry.size,
        method: entry.method,
        checksum: entry.checksum,
        compressed: payload,
      });
    } else if (entry.name !== "LEIA-ME.txt") {
      const volume = new File([payload], entry.name, { type: "application/gzip" });
      volumes.push(identify(volume, entry));
    }
  }

  const selected = legacy ? [await legacyArchive(file, originals, signal)] : volumes;

  return orderedArchiveFiles(selected);
}

function checkName(raw: string, legacy: boolean, seen: Set<string>) {
  const name = legacy ? raw.replace(/^\.\//, "") : raw;

  if (seen.has(name)) {
    throw new TypeError("O ZIP contém um arquivo repetido.");
  }

  seen.add(name);

  if (legacy) {
    const segments = name.replace(/\/$/, "").split("/");

    if (numbered.test(name)) {
      throw new TypeError(
        "O ZIP mistura um pacote de manifesto com volumes numerados.",
      );
    }

    if (name.includes("\\") || segments.some((s) => !s || s === "." || s === "..")) {
      throw new TypeError("O ZIP contém um caminho de arquivo inválido.");
    }
  } else if (name !== "LEIA-ME.txt" && !isVolume(name)) {
    throw new TypeError("O ZIP contém um nome ou caminho inesperado para um volume.");
  }
}

function isVolume(name: string) {
  const match = numbered.exec(name);
  const number = Number(match?.[1]);
  const section = match?.[2] ?? "";

  return (
    Number.isSafeInteger(number) &&
    number > 0 &&
    name === `atlas-${String(number).padStart(5, "0")}-${section}.tar.gz` &&
    sections.includes(section)
  );
}
