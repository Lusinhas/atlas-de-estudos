import type { ReactElement } from "react";
import { PracticeArea } from "~/ui/practice";
import { Screen } from "./view";

const areas: Record<string, string> = {
  questoes: "questions",
  provas: "exams",
  simulados: "exams",
  redacoes: "writing",
};

export function Page({
  url: input,
  data,
}: {
  url: string | URL;
  data: unknown;
}): ReactElement {
  const url = new URL(input);
  const [section = ""] = url.pathname.split("/").filter(Boolean);

  return (
    <PracticeArea value={areas[section]}>
      <Screen url={url} data={data} />
    </PracticeArea>
  );
}
