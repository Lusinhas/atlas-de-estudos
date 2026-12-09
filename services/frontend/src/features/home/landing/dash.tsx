import { useEffect, useState } from "react";
import { due, Resume, Today } from "~/features/home/about";
import { type Layout, rememberLayout } from "~/features/home/hint";
import { type Study, useStudy } from "~/features/home/recent";
import { useAnimatedSize } from "~/ui/motion";

const holdLimit = 1500;

export function Dash({ layout }: { layout?: Layout }) {
  const study = useStudy();
  const region = useAnimatedSize<HTMLDivElement>(shape(study, layout));
  const holding = useHold(!layout && !study);

  useEffect(() => {
    if (study) {
      rememberLayout({ resume: study.items.length, today: due(study.counts) });
    }
  }, [study]);

  return (
    <section className="dash" aria-labelledby="dash-titulo">
      <h1 id="dash-titulo">Início</h1>
      <div ref={region} className="dash-study" data-holding={holding || undefined}>
        <Resume items={study?.items} rows={layout?.resume} />
        <Today counts={study?.counts} expected={layout?.today} />
      </div>
    </section>
  );
}

function shape(study?: Study, layout?: Layout) {
  if (!study) {
    return `${layout?.resume}.${layout?.today.join(" ")}`;
  }

  return `${study.items.length}.${due(study.counts).join(" ")}`;
}

function useHold(waiting: boolean) {
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    if (!waiting) {
      return;
    }

    const timer = window.setTimeout(() => setExpired(true), holdLimit);

    return () => window.clearTimeout(timer);
  }, [waiting]);

  return waiting && !expired;
}
