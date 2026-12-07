import type { ReactNode } from "react";
import { Reader } from "~/features/reading";
import type { Reading } from "~/features/reading/publication";
import { Library } from "~/features/study/catalog";
import type { Collection, Course } from "~/features/study/course";
import { type CourseData, Curriculum } from "~/features/study/curriculum";
import { lessonTrail, places } from "~/features/study/routing";
import {
  Guard,
  Strategies,
  Track,
  type TrackData,
  Training,
} from "~/features/training";
import type { CrumbStep } from "~/ui/page";

interface View {
  name: string;
  content: ReactNode;
}

export function origin(url: URL): CrumbStep {
  return url.pathname.startsWith("/treinos") ? places.training : places.library;
}

export function view(url: URL, data: object): View {
  if ("lesson" in data) {
    return lesson(url, data as Reading);
  }

  if ("course" in data) {
    const course = data as CourseData;
    const content = (
      <Guard course={course.course.slug} trail={[places.library]}>
        <Curriculum url={url} data={course} />
      </Guard>
    );

    return { name: "course", content };
  }

  return "track" in data ? track(url, data as TrackData) : catalog(url, data);
}

function lesson(url: URL, response: Reading): View {
  const reading = { ...response, study: response.study ?? {} };
  const course = reading.lesson.course?.slug ?? "";
  const content = (
    <Guard
      course={course}
      lesson={reading.lesson.slug}
      trail={lessonTrail(reading.lesson)}
    >
      <Reader url={url} data={reading} />
    </Guard>
  );

  return { name: "lesson", content };
}

function track(url: URL, data: TrackData): View {
  const content = (
    <Guard course={data.track.slug} trail={[places.training]}>
      <Track url={url} data={data} />
    </Guard>
  );

  return { name: "track", content };
}

function catalog(url: URL, data: object): View {
  if (/\/estrategias(?:-de-prova)?\/?$/.test(url.pathname)) {
    return { name: "strategies", content: <Strategies data={data as Collection} /> };
  }

  if (url.pathname.startsWith("/treinos")) {
    const items = (data as { items: Course[] }).items;

    return { name: "training", content: <Training items={items} /> };
  }

  return { name: "library", content: <Library url={url} data={data as Collection} /> };
}
