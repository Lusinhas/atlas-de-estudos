import { searchResultDtoSchema } from "@atlas/core";

export function parseSearch(value: unknown) {
  return searchResultDtoSchema.parse(value);
}
