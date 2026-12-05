import { test as playwright } from "@playwright/test";
import { hasArtwork, hasDatabase } from "./index";

export { expect, type Locator } from "@playwright/test";
export const test = hasDatabase ? playwright : playwright.skip;
export const artworkTest = hasArtwork ? test : playwright.skip;
