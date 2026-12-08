import { Icon } from "~/ui/elements";
import { useNotebook } from "./resume";

interface Counts {
  due: number;
  mistakes: number;
}

const cards = [
  [
    "due",
    "calendar",
    "Revisões para hoje",
    "Retome as questões que vencem hoje.",
    "/caderno/revisao",
  ],
  [
    "mistakes",
    "flag",
    "Erros para revisar",
    "Pratique de novo o que você classificou.",
    "/caderno/erros",
  ],
] as const;

export function Today() {
  const counts = useNotebook(pending);
  const shown = cards.filter(([key]) => (counts?.[key] ?? 0) > 0);

  if (!shown.length) {
    return null;
  }

  return (
    <section className="today arrive" aria-labelledby="hoje-titulo">
      <h2 id="hoje-titulo">Para hoje</h2>
      <ul>
        {shown.map(([key, icon, title, text, href]) => (
          <li key={key}>
            <a className="today-card" href={href}>
              <Icon name={icon} size={20} />
              <strong>{title}</strong>
              <span className="today-count">{counts?.[key]}</span>
              <small>{text}</small>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

async function pending(): Promise<Counts> {
  try {
    const { summary } = await import("~/features/notebook/local");

    return await summary();
  } catch {
    return { due: 0, mistakes: 0 };
  }
}
