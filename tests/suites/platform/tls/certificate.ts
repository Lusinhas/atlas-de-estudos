import { createHash, X509Certificate } from "node:crypto";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

export async function certificate() {
  const directory = await mkdtemp(join(tmpdir(), "atlas-loopback-"));
  const cert = join(directory, "cert.pem");
  const key = join(directory, "key.pem");

  try {
    const command = Bun.spawn(
      [
        "openssl",
        "req",
        "-x509",
        "-newkey",
        "ec",
        "-pkeyopt",
        "ec_paramgen_curve:P-256",
        "-nodes",
        "-days",
        "1",
        "-sha256",
        "-subj",
        "/CN=127.0.0.1",
        "-addext",
        "subjectAltName=DNS:localhost,IP:127.0.0.1",
        "-addext",
        "extendedKeyUsage=serverAuth",
        "-keyout",
        key,
        "-out",
        cert,
      ],
      { stdout: "ignore", stderr: "ignore" },
    );
    if (await command.exited) {
      throw new Error("O OpenSSL não gerou o certificado de loopback.");
    }

    const [chain, secret] = await Promise.all([readFile(cert), readFile(key)]);
    const { publicKey } = new X509Certificate(chain);
    const spki = publicKey.export({ format: "der", type: "spki" });
    const fingerprint = createHash("sha256").update(spki).digest("base64");

    return { cert: chain, key: secret, fingerprint };
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}

export type Certificate = Awaited<ReturnType<typeof certificate>>;
