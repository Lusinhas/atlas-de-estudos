import { assets } from "./assets";
import { bundles } from "./bundle";

const onlyArt = Bun.argv.includes("--art-only");

if (onlyArt) {
  await assets("art");
} else {
  await assets(Bun.env.ATLAS_BUILD_WITHOUT_ART === "1" ? "without-art" : "all");
  await bundles();
}
