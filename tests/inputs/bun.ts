import { test } from "bun:test";
import { hasArtwork, hasCatalog, hasDatabase } from "./index";

export const artworkTest = test.skipIf(!hasArtwork);
export const catalogTest = test.skipIf(!hasCatalog);
export const databaseTest = test.skipIf(!hasDatabase);
export const catalogDatabaseTest = test.skipIf(!hasCatalog || !hasDatabase);
