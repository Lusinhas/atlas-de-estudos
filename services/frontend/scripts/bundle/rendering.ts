const path = Bun.fileURLToPath(
  new URL("../../src/ui/text/deferred.ts", import.meta.url),
);

export const deferredFormatting: Bun.BunPlugin = {
  name: "deferred-formatting",
  setup(build) {
    build.onResolve({ filter: /^~\/ui\/text\/formats$/ }, () => ({ path }));
  },
};
