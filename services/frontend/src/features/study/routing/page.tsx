import { Library, Strategies } from "../catalog";
import { Guard } from "../challenge";
import { type CourseData, Curriculum } from "../course";
import type { Collection, Course, Reading } from "../data";
import { Reader } from "../reader";
import { Track, type TrackData, Training } from "../tracks";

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
