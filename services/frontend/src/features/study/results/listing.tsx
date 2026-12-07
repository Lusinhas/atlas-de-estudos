import type { Lesson } from "~/features/reading/publication";
import { kinds } from "~/features/study/course";
import { lessonLink } from "~/features/study/routing";
import { AtlasIcon } from "~/ui/elements";

export function Listing({ lesson }: { lesson: Lesson }) {
  const minutes = lesson.readingMinutes > 0 ? `${lesson.readingMinutes} min` : "";
  const details = [lesson.course?.title, kinds[lesson.kind ?? "base"], minutes];

  return (
    <a className="list-row st-listing" href={lessonLink(lesson)}>
      <div>
        <small className="meta">
          {details.filter(Boolean).map((detail) => (
            <span key={detail}>{detail}</span>
          ))}
        </small>
        <h3>{lesson.title}</h3>
        {lesson.subtitle && <p>{lesson.subtitle}</p>}
      </div>
      <span className="st-cue">
        <span>Ler aula</span>
        <AtlasIcon name="arrow" size={16} />
      </span>
    </a>
  );
}
