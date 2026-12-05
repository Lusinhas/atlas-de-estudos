import { Library, Strategies } from "~/features/study/catalog";
import { Guard } from "~/features/study/challenge";
import {
  type Collection,
  type Course,
  type CourseData,
  Curriculum,
} from "~/features/study/course";
import { Reader } from "~/features/study/reader";
import type { Reading } from "~/features/study/reader/publication";
import { Track, type TrackData, Training } from "~/features/study/tracks";

export function Page({ url, data }: { url: string; data: unknown }) {
  const current = new URL(url, "https://atlas.invalid");
  return (
    <div className="wrap page st-study">
      <Content url={current} data={data} />
    </div>
  );
}

function Content({ url, data }: { url: URL; data: unknown }) {
  if (!data || typeof data !== "object" || "status" in data || "error" in data) {
    return (
      <section className="st-paper">
        <h1>Conteúdo indisponível</h1>
        <a href="/aulas">Voltar à biblioteca</a>
      </section>
    );
  }

  if ("lesson" in data) {
    const response = data as Reading;
    const reading = { ...response, study: response.study ?? {} };

    return (
      <Guard course={reading.lesson.course?.slug ?? ""} lesson={reading.lesson.slug}>
        <Reader url={url} data={reading} />
      </Guard>
    );
  }

  if ("course" in data) {
    const course = data as CourseData;
    return (
      <Guard course={course.course.slug}>
        <Curriculum url={url} data={course} />
      </Guard>
    );
  }

  if ("track" in data) {
    const track = data as TrackData;
    return (
      <Guard course={track.track.slug}>
        <Track url={url} data={track} />
      </Guard>
    );
  }

  if (/\/estrategias(?:-de-prova)?\/?$/.test(url.pathname)) {
    return <Strategies data={data as Collection} />;
  }

  if (url.pathname.startsWith("/treinos")) {
    return <Training items={(data as { items: Course[] }).items} />;
  }

  return <Library url={url} data={data as Collection} />;
}
