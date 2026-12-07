import type { Listing } from "~/features/practice/transport";
import type { Question } from "~/features/questions/reader";
import { AtlasIcon } from "~/ui/elements";
import { Banner, caption, Frame, Outside, webAddress } from "~/ui/practice";
import type { Exam } from "./exam";
import { Questions } from "./questions";
import { Summary } from "./rail";

interface BookProps {
  url: URL;
  exam: Exam;
  questions: Listing<Question>;
}

export function Book({ url, exam, questions }: BookProps) {
  return (
    <Frame label="Arquivo de provas" back="/provas">
      <Banner
        eyebrow="Caderno de prova"
        title={caption(exam.booklet) || exam.title}
        description={[exam.institution.shortName, exam.year, exam.phase]
          .filter(Boolean)
          .join(" · ")}
      >
        <Originals exam={exam} />
      </Banner>
      <div className="pr-detail">
        <Questions url={url} exam={exam} questions={questions} />
        <Summary exam={exam} questions={questions} />
      </div>
    </Frame>
  );
}

function Originals({ exam }: { exam: Exam }) {
  if (!webAddress(exam.sourceUrl) && !webAddress(exam.answerUrl)) {
    return null;
  }

  return (
    <div className="actions">
      <Outside primary href={exam.sourceUrl}>
        <AtlasIcon name="externalFile" size={16} />
        Abrir prova original
      </Outside>
      <Outside href={exam.answerUrl}>
        <AtlasIcon name="exam" size={16} />
        Consultar gabarito
      </Outside>
    </div>
  );
}
