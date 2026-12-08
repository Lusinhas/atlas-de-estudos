import { Box } from "~/features/reading/boxes";
import { Formulas } from "~/features/reading/materials";
import type { Progress } from "~/features/reading/progress";
import type { Reading } from "~/features/reading/publication";
import type { Reader } from "~/features/reading/verification";
import { RichText } from "~/ui/content";
import { Gate, Go } from "./gate";

interface Props {
  progress: Progress;
  data: Reading;
  reader: Reader;
}

export function Quick({ progress, data, reader }: Props) {
  if (!(progress.complete && progress.approved)) {
    return <Gate progress={progress} reader={reader} />;
  }

  const { study, lesson } = data;
  const summary = study.concept?.definition || lesson.excerpt?.trim();
  const terms = study.unit?.terms ?? [];
  const formulas = !!(study.formulaGuide || study.formulaRelation);

  return (
    <>
      <Box id="aula-rapida" title="Aula rápida" icon="lesson" className="st-quick">
        {summary && <RichText value={summary} />}
        {terms.map(([key, text]) => (
          <section key={key}>
            <h3>{key}</h3>
            <RichText value={text} />
          </section>
        ))}
        {!summary && !terms.length && !formulas && <Pending reader={reader} />}
      </Box>
      <Formulas study={study} />
    </>
  );
}

function Pending({ reader }: { reader: Reader }) {
  return (
    <>
      <p className="st-remark">
        O resumo rápido desta aula ainda não foi publicado. A teoria continua disponível
        para revisar.
      </p>
      <Go reader={reader} mode="teoria">
        Rever a teoria
      </Go>
    </>
  );
}
