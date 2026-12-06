import { practiceCases } from "./practice";
import { studyCases } from "./study";

export type ReadCatalog = (path: string) => Promise<unknown>;

export type CatalogPage = {
  name: string;
  path: string;
  regions: {
    name: string;
    selector: string;
    expected?: string;
    kind?: "institution-link" | "exam-results";
  }[];
};

export async function catalogCases(read: ReadCatalog): Promise<CatalogPage[]> {
  const [study, practice] = await Promise.all([studyCases(read), practiceCases(read)]);

  return [...study, ...practice];
}
