import { contentSchema } from "@atlas/core";
import { metadata } from "@/data";
import { context, description, title } from "../../../../resources/convocation.json";

export { default } from "./screen";

export function loader() {
  return { title, description, blocks: contentSchema.parse(context) };
}

export const meta = () => metadata(title);
