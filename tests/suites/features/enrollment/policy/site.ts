import { localOptions } from "@scripts/local/host";
import { convertV4MiniflareOptions, Miniflare } from "miniflare";
import { fixture } from "~/platform/hosting";

export function policySite(bindings: Record<string, string>) {
  return fixture(0, false, true, async (settings) => {
    const options = await localOptions(settings);
    const backend = options.workers.find((worker) => worker.name === "atlas-backend");
    if (!backend) {
      throw new Error("A fixture depende do Worker do backend.");
    }

    backend.bindings = { ...backend.bindings, ...bindings };

    return new Miniflare(convertV4MiniflareOptions(options));
  });
}
