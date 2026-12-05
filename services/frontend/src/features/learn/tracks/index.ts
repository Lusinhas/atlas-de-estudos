import type { TrainingListDto } from "@atlas/core";
import type { LoaderFunctionArgs } from "react-router";

import { metadata, retrieve } from "@/application/data";

export { default } from "./screen";

export function loader({ request }: LoaderFunctionArgs) {
  return retrieve<TrainingListDto>("/treinos", undefined, request);
}

export const meta = () => metadata("Treinos guiados");
