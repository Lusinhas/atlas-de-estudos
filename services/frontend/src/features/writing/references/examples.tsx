import { object, words } from "@/application/data/notebook";

export function Examples({ uses }: { uses: unknown[] }) {
  const entries = uses.map(example).filter((item) => item.text);

  if (!entries.length) {
    return null;
  }

  return (
    <section className="referenceExamples">
      <h3>
        {entries.length === 2
          ? "Dois usos na dissertação"
          : "Aplicações na dissertação"}
      </h3>
      <ul>
        {entries.map(({ axis, title, text, position }) => (
          <li key={position} className="referenceExample">
            {axis && <small>{axis}</small>}
            {title && <h4>{title}</h4>}
            <p>{text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function example(value: unknown, position: number) {
  const fields = object(value);

  return {
    position,
    axis: words(fields.eixo),
    title: words(fields.tema),
    text: typeof value === "string" ? value : words(fields.trecho),
  };
}
