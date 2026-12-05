import { useEffect, useState } from "react";
import type { Packet } from "~/features/notebook/offline";
import { loadPacket } from "~/features/notebook/offline";
import { Chapters } from "~/features/notebook/offline/reader/chapters";
import { restriction } from "~/features/notebook/offline/reader/restriction";
import { Figures } from "~/features/notebook/screens/shared/figures";
import { RichText } from "~/ui/content";
import { ButtonLink } from "~/ui/elements";
import { Exercise } from "./question";

export function Reader({ id }: { id: string }) {
  const [packet, setPacket] = useState<Packet>();
  const [images, setImages] = useState(new Map<string, string>());
  const [error, setError] = useState("");
  useEffect(() => {
    let valid = true;
    const urls = new Map<string, string>();
    loadPacket(id)
      .then(async (saved) => {
        const blocked = await restriction(saved.packet?.lesson.lesson.courseSlug);

        if (!valid) {
          return;
        }

        if (!saved.packet) {
          setError("Este conjunto não está baixado neste aparelho.");
          return;
        }

        if (blocked) {
          setError(blocked);
          return;
        }

        for (const [key, blob] of saved.images) {
          urls.set(key, URL.createObjectURL(blob));
        }

        setImages(urls);
        setPacket(saved.packet);
      })
      .catch(() => {
        if (valid) {
          setError("Não foi possível abrir este conjunto.");
        }
      });

    return () => {
      valid = false;

      for (const url of urls.values()) {
        URL.revokeObjectURL(url);
      }
    };
  }, [id]);

  const lesson = packet?.lesson.lesson;

  return (
    <div className="wrap page notebook nb-reader">
      <ButtonLink href="/caderno/sem-rede">Estudar sem rede</ButtonLink>
      {!lesson || !packet ? (
        <p role="status">{error || "Abrindo aula…"}</p>
      ) : (
        <>
          <article className="panel">
            <p>
              {lesson.course?.title} · {lesson.readingMinutes} min de leitura
            </p>
            <h1>{lesson.title}</h1>
            <p>{lesson.subtitle}</p>
            <details open>
              <summary>Teoria</summary>
              <RichText value={lesson.content} />
              <Figures assets={packet.lesson.assets} images={images} />
            </details>
            <Chapters study={packet.lesson.study} questions={packet.questions} />
          </article>
          <section aria-label="Questões da aula">
            <h2>Pratique com cinco questões</h2>
            {packet.questions.map((item) => (
              <Exercise item={item} images={images} key={item.id} />
            ))}
          </section>
        </>
      )}
    </div>
  );
}
