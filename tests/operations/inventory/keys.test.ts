import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { cli, Deployment, writeSource } from "../fixtures";
import { asset } from "./fixtures";

test.each(["media/ação.png", "media/meu mapa.png", "midia/foto.webp"])(
  "envio e conferência recusam a chave pública incompatível %s",
  (key) => {
    using job = new Deployment();
    job.archive.assets = [asset("media/ok.png"), asset(key)];
    writeSource(job.archive);

    const upload = cli("deploy:r2", job.archive.root, job.out, ["--dry-run"]);
    const report = JSON.parse(readFileSync(join(job.out, "r2/report.json"), "utf8"));
    expect(upload.status).toBe(1);
    expect(report).toMatchObject({ uploaded: 0, skipped: 0, failed: 1 });
    expect(report.errors[0]).toContain(key);

    const check = job.verify("--skip-d1");
    expect(check.status).toBe(1);
    expect(check.stdout + check.stderr).toContain(key);
  },
);
