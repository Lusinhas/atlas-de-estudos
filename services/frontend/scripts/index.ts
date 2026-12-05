import { assets } from "./assets";
import { compile } from "./compile";

await assets();
await compile("src/application/client/index.ts", "dist", "app.[ext]");
await compile("src/features/notebook/worker/index.ts", "dist", "sw.js");
await compile("src/index.ts", "build", "index.[ext]", true);
