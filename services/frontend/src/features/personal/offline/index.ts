import type { LoaderFunctionArgs } from "react-router";
import { metadata, retrieve } from "@/application/data";

export { privateHeaders as headers } from "@/application/data/controls";
export { default } from "./screen";

export interface Downloadable {
  id: string;
  title: string;
  readingMinutes: number;
  courseSlug: string;
  urlSlug: string;
}

export async function loader({ request }: LoaderFunctionArgs) {
  try {
    const { items } = await retrieve<{ items: Downloadable[] }>(
      "/offline",
      undefined,
      request,
    );

    return { items, failed: false };
  } catch (error) {
    if (request.signal.aborted) {
      throw error;
    }

    return { items: [] as Downloadable[], failed: true };
  }
}

export const meta = () => metadata("Estudar sem rede");
