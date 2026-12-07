import type { ReactElement } from "react";
import type { Exam } from "~/features/exams";
import { Book, Exams } from "~/features/exams";
import type { Catalog, Institution, Listing } from "~/features/practice/transport";
import { QuestionPage } from "~/features/questions";
import { Bank } from "~/features/questions/bank";
import type { Question } from "~/features/questions/reader";
import { Simulation } from "~/features/simulations";
import {
  Activity,
  activityPath,
  EssayPage,
  ModelPage,
  ReferenceCard,
  Workshop,
} from "~/features/writing";
import type { Counts, Essay, Model, Reference } from "~/features/writing/reader";
import { ImageDimensions, type ImageMetadata, imageDimensions } from "~/ui/media";
import { Frame } from "~/ui/practice";

interface Results<T> {
  listing: Listing<T>;
  boards: { items: Institution[] };
  library: { counts: Counts };
}

export function Screen({ url, data }: { url: URL; data: unknown }): ReactElement {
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

  return writing(url, data, sub, id);
}

function writing(url: URL, data: unknown, sub?: string, id?: string) {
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
    const { essay, assets } = data as { essay: Essay; assets?: ImageMetadata[] };

    return (
      <ImageDimensions value={imageDimensions(assets)}>
        <EssayPage essay={essay} />
      </ImageDimensions>
    );
  }

  return <Workshop url={url} {...(data as Results<Essay | Model | Reference>)} />;
}
