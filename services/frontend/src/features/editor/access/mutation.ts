export { mutateEditor as mutate } from "@atlas/authoring";

export function fault(error: unknown) {
  return error instanceof Error ? error.message : "Tente novamente.";
}
