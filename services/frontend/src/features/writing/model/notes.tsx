import { object, words } from "@/application/data/notebook";
import { Disclosure } from "@/ui";
import { Inline } from "@/ui/material";

export function modelNotes(values: unknown[]) {
  const comments: { key: string; text: string; focus: string }[] = [];
  const notes = new Set<string>();

  for (const value of values) {
    const fields = object(value);
    const text =
      words(value) ||
      words(fields.texto || fields.text || fields.comment || fields.leitura);

    if (text) {
      const ordinal = comments.filter((item) => item.text === text).length;
      comments.push({ key: `${text}-${ordinal}`, text, focus: words(fields.foco) });
    }

    if (fields.guia === true && words(fields.paginas)) {
      notes.add(`Páginas do guia · ${words(fields.paginas)}`);
    }

    if (words(fields.notaEditorial)) {
      notes.add(words(fields.notaEditorial));
    }
  }

  return { comments, notes: [...notes] };
}

export function ModelComments({
  comments,
}: Pick<ReturnType<typeof modelNotes>, "comments">) {
  if (!comments.length) {
    return null;
  }

  return (
    <Disclosure title="Comentários" className="modelComments" open>
      <ol>
        {comments.map(({ key, focus, text }) => (
          <li key={key}>
            {focus && (
              <strong>
                <Inline text={focus} />
              </strong>
            )}
            <p>
              <Inline text={text} />
            </p>
          </li>
        ))}
      </ol>
    </Disclosure>
  );
}
