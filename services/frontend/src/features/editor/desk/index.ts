import { metadata } from "@/application/data";

export { privateHeaders as headers } from "@/application/data/controls";
export { loader } from "./load";
export { default } from "./screen";

export const meta = () => metadata("Administração do Atlas");
