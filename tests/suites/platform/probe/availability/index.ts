import { origin } from "~/platform/probe/network/access";
import { sample } from "./check";

export async function availability(
  address: string,
  check = sample,
  pause = () => Bun.sleep(750),
) {
  const startedAt = new Date().toISOString();
  const target = origin(address);
  const first = await check(target);
  const attempts = [first];
  if (
    ["network", "timeout", "degraded"].includes(first.state) ||
    first.http === 502 ||
    first.http === 503 ||
    first.http === 504
  ) {
    await pause();
    attempts.push(await check(target));
  }

  const last = attempts.at(-1);
  const status =
    last?.state === "ok" ? (attempts.length === 1 ? "ok" : "recovered") : "failed";
  return { status, startedAt, attempts };
}

if (import.meta.main) {
  const address = Bun.env.ATLAS_PROBE_ORIGIN;
  try {
    const local =
      address &&
      ["localhost", "127.0.0.1", "[::1]"].includes(new URL(origin(address)).hostname);
    if (Bun.env.CI && local) throw new Error();
    const result = address ? await availability(address) : { status: "disabled" };
    console.log(JSON.stringify(result));
    process.exitCode = result.status === "failed" ? 1 : 0;
  } catch {
    console.log(JSON.stringify({ status: "configuration" }));
    process.exitCode = 2;
  }
}
