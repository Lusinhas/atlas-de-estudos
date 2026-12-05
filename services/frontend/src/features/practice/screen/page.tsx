import type { ReactElement } from "react";
import { Bank, Book, Exams } from "~/features/practice/catalog";
import type { Catalog, Label, Listing } from "~/features/practice/catalog/bank";
import type { Exam } from "~/features/practice/catalog/exams";
import { QuestionPage } from "~/features/practice/question";
import type { Question } from "~/features/practice/question/reader";
import { Simulation } from "~/features/practice/simulation";
import { Frame } from "~/features/practice/ui";
import {
  Activity,
  activityPath,
  EssayPage,
  ModelPage,
  ReferenceCard,
  Workshop,
} from "~/features/practice/writing";
import type {
  Counts,
  Essay,
  Model,
  Reference,
} from "~/features/practice/writing/reader";

interface Results<T> {
  listing: Listing<T>;
  boards: { items: Label[] };
  library: { counts: Counts };
}

export function Page({
  url: input,
  data,
}: {
  url: string | URL;
  data: unknown;
}): ReactElement {
  const url = new URL(input);
  const [section, sub, id] = url.pathname.split("/").filter(Boolean);

  if (section === "simulados") {
    return <Simulation catalog={data as Catalog} />;
  }

  if (section === "questoes") {
    if (sub) {
      return <QuestionPage url={url} q={data as Question} />;
    }

    return <Bank url={url} {...(data as Results<Question>)} />;
  }

  if (section === "provas") {
    if (sub) {
      return (
        <Book url={url} {...(data as { exam: Exam; questions: Listing<Question> })} />
      );
    }

    return <Exams url={url} {...(data as Results<Exam>)} />;
  }

  if (url.pathname === activityPath) {
    return <Activity />;
  }

  if (sub === "modelos" && id) {
    return <ModelPage model={data as Model} />;
  }

  if (sub === "repertorios" && id) {
    return (
      <Frame label="Repertórios de redação" back="/redacoes/repertorios">
        <ReferenceCard open item={data as Reference} />
      </Frame>
    );
  }

  if (sub === "atividades") {
    return (
      <Frame label="Oficina de redação" back="/redacoes">
        <h1>Atividade não encontrada</h1>
      </Frame>
    );
  }

  if (sub && sub !== "modelos" && sub !== "repertorios") {
    return <EssayPage essay={(data as { essay: Essay }).essay} />;
  }

  return <Workshop url={url} {...(data as Results<Essay | Model | Reference>)} />;
}
