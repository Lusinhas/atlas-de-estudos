import { Icon } from "@/ui";
import { Inline } from "@/ui/material";

interface Props {
  text?: string;
  criteria?: string;
  combined: boolean;
  notes: string[];
}

export function ModelSources({ text, criteria, combined, notes }: Props) {
  if (!text && !criteria && !notes.length) {
    return null;
  }

  const textLabel = combined
    ? "Texto original e critérios da banca"
    : "Abrir texto original";

  return (
    <section className="modelSources" aria-label="Fontes do modelo">
      <h2>Fontes</h2>
      <div className="modelSourceBody">
        {notes.map((note) => (
          <p key={note}>
            <Inline text={note} />
          </p>
        ))}
        {text && <DocumentLink href={text} label={textLabel} />}
        {criteria && !combined && (
          <DocumentLink href={criteria} label="Ver critérios da banca" />
        )}
      </div>
    </section>
  );
}

function DocumentLink({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      data-relief=""
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${label} (abre em nova aba)`}
    >
      <Icon name="exam" size={16} />
      <span>{label}</span>
      <Icon name="arrow" size={15} />
    </a>
  );
}
