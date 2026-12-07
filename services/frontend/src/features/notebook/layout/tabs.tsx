import { useLayoutEffect, useRef } from "react";
import { type Summary, summary } from "~/features/notebook/local";
import { useLoad } from "~/features/notebook/shared";
import { Icon } from "~/ui/elements";
import { paintTabs } from "~/ui/marks";
import { order, pages } from "./pages";

const units: Record<keyof Summary, [string, string]> = {
  records: ["registro", "registros"],
  due: ["revisão para hoje", "revisões para hoje"],
  mistakes: ["erro classificado", "erros classificados"],
};

export function Tabs({ path }: { path: string }) {
  const strip = useStrip();
  const { value } = useLoad<Summary | null>(summary, null);

  return (
    <nav className="nb-tabs" aria-label="Ferramentas do caderno">
      <div ref={strip} className="nb-tabs-strip" data-tab-strip>
        {order.map((href) => {
          const { label, icon, tone, count } = pages[href];

          return (
            <a
              key={href}
              href={href}
              data-tone={tone}
              aria-current={href === path ? "page" : undefined}
            >
              <Icon name={icon} size={16} />
              <span>{label}</span>
              {count && <Count kind={count} value={value?.[count]} />}
            </a>
          );
        })}
      </div>
    </nav>
  );
}

function Count({ kind, value }: { kind: keyof Summary; value?: number }) {
  const [one, many] = units[kind];
  const alert = kind !== "records" && !!value;

  return (
    <span
      className="nb-tab-count"
      data-ready={value === undefined ? undefined : true}
      data-alert={alert || undefined}
    >
      <span aria-hidden="true">{value ?? ""}</span>
      {value !== undefined && (
        <span className="visually-hidden">
          , {value} {value === 1 ? one : many}
        </span>
      )}
    </span>
  );
}

function useStrip() {
  const strip = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const rail = strip.current;
    const current = rail?.querySelector<HTMLElement>('[aria-current="page"]');

    if (rail && current && rail.scrollWidth > rail.clientWidth) {
      rail.scrollLeft =
        current.offsetLeft - (rail.clientWidth - current.offsetWidth) / 2;
    }

    return rail ? paintTabs(rail) : undefined;
  }, []);

  return strip;
}
