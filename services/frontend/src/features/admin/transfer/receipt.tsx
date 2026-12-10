import { notices, type Receipt } from "~/features/admin/package";
import { labelled } from "~/ui/common";
import { Icon } from "~/ui/elements";

const names: Record<string, string> = {
  institutions: "Instituições",
  assets: "Arquivos",
  areas: "Categorias",
  subjects: "Assuntos",
  courses: "Disciplinas",
  course_study_orders: "Ordens de estudo",
  modules: "Etapas",
  exams: "Provas",
  questions: "Questões",
  lessons: "Aulas",
  course_lessons: "Aulas nos cursos",
  lesson_studies: "Estudos das aulas",
  essays: "Propostas de redação",
  essay_models: "Modelos de redação",
  essay_repertoires: "Repertórios",
  training_tracks: "Treinos",
  training_stages: "Etapas de treino",
  training_items: "Atividades de treino",
};

export function Summary({ receipt }: { receipt: Receipt }) {
  const counts = Object.entries(receipt.imported).filter(([, total]) => total > 0);

  return (
    <section className="editor-receipt arrive" aria-labelledby="editor-receipt">
      <h3 id="editor-receipt">
        <Icon name="success" size={16} />
        Pacote importado
      </h3>
      {counts.length ? (
        <dl className="facts">
          {counts.map(([key, total]) => (
            <div key={key}>
              <dt>{labelled(names[key] ?? key)}</dt>
              <dd>{total}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p>O pacote não trouxe registros novos.</p>
      )}
      {notices(receipt).map(({ message, links }) => (
        <div key={message} className="notice warning editor-created">
          <Icon name="alert" size={16} />
          <div>
            <p>{message}</p>
            <ul>
              {links.map(([href, label]) => (
                <li key={href}>
                  <a href={href}>{label}</a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ))}
    </section>
  );
}
