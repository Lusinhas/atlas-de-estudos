import { contentSchema } from "@atlas/core";
import { metadata } from "@/application/data";
import { context, description, title } from "../../../../data/convocation.json";

export { default } from "./screen";

export function loader() {
  return { title, description, blocks: contentSchema.parse(context) };
}

export const meta = () => metadata(title);
