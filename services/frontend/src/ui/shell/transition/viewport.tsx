import { type ReactNode, useEffect, useRef } from "react";
import { useLocation, useNavigation } from "react-router";

import { useArrival } from "../arrival";
import { useSlides } from "../slides";
import { StudyNavigation } from "../study";
import { useDisclosures } from "./disclosures";
import { usePress } from "./press";

export function Viewport({ children }: { children: ReactNode }) {
  const { pathname, hash, key } = useLocation();
  const { state } = useNavigation();
  const main = useRef<HTMLElement>(null);
  const previous = useRef(pathname);

  useArrival(main, key);
  useDisclosures(main);
  usePress();
  useSlides();

  useEffect(() => {
    if (previous.current === pathname) {
      return;
    }

    previous.current = pathname;

    if (!hash) {
      main.current?.focus({ preventScroll: true });
    }
  }, [pathname, hash]);

  return (
    <StudyNavigation>
      <main ref={main} id="conteudo" tabIndex={-1} aria-busy={state !== "idle"}>
        <div
          className="routeView"
          key={/^\/admin(?:\/|$)/u.test(pathname) ? "/admin" : pathname}
        >
          {children}
        </div>
      </main>
    </StudyNavigation>
  );
}
