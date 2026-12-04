import {
  createContext,
  type ReactNode,
  useContext,
  useLayoutEffect,
  useState,
} from "react";
import { useMatches } from "react-router";

import { currentReading } from "./identity";
import { ReadingJourney } from "./journey";

const State = createContext<ReadingJourney | null>(null);

export function StudyNavigation({ children }: { children: ReactNode }) {
  const [journey] = useState(() => new ReadingJourney());
  const reading = currentReading(useMatches());
  const id = reading?.id;
  const course = reading?.course;

  useLayoutEffect(() => {
    journey.visit(id && course ? { id, course } : null);
  }, [journey, id, course]);

  return <State.Provider value={journey}>{children}</State.Provider>;
}

export function useReadingJourney() {
  return useContext(State);
}
