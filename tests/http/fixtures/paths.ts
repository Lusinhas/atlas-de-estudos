import { fileURLToPath } from "node:url";

export const catalog = fileURLToPath(new URL("./catalog.sql", import.meta.url));
export const media = fileURLToPath(new URL("./media.svg", import.meta.url));
export const simulation = fileURLToPath(new URL("./simulation.sql", import.meta.url));
export const adminPassword = "Atlas test password only";
