import { type ReactNode, useEffect, useRef } from "react";
import { Illustration } from "./art";

type Content = { children?: ReactNode };
type Heading = Content & {
  title: string;
  description?: ReactNode;
  eyebrow?: ReactNode;
  image?: string;
  visual?: ReactNode;
};

export function PageHeader({
  title,
  description,
  eyebrow,
  image,
  visual,
  children,
}: Heading) {
  return (
    <header className="hero" data-illustrated={image || visual ? true : undefined}>
      <div className="hero-copy">
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
        {children}
      </div>
      {visual ? (
        <div className="hero-image hero-sculpture" aria-hidden="true">
          {visual}
        </div>
      ) : image ? (
        <Illustration key={image} src={image} as="div" className="hero-image" />
      ) : null}
    </header>
  );
}

export function Panel({ children, title }: Content & { title?: string }) {
  return (
    <section className="panel">
      {title && <h2>{title}</h2>}
      {children}
    </section>
  );
}

export function PanelSummary({
  children,
  className,
}: Content & { className?: string }) {
  const control = usePress<HTMLElement>(true);

  return (
    <summary ref={control} className={className}>
      {children}
    </summary>
  );
}

export function usePress<T extends HTMLElement>(enabled: boolean) {
  const reference = useRef<T>(null);
  useEffect(() => {
    if (enabled && reference.current) {
      return trackPress(reference.current);
    }
  }, [enabled]);

  return reference;
}

function trackPress(control: HTMLElement) {
  let release = 0;
  const press = () => {
    window.clearTimeout(release);
    control.toggleAttribute("data-pressed", true);
    release = window.setTimeout(() => control.removeAttribute("data-pressed"), 145);
  };

  control.addEventListener("click", press);

  return () => {
    window.clearTimeout(release);
    control.removeEventListener("click", press);
    control.removeAttribute("data-pressed");
  };
}

export function Empty({ title, children }: Content & { title: string }) {
  return (
    <section className="panel empty">
      <h2>{title}</h2>
      {children}
    </section>
  );
}

export function ButtonLink({
  href,
  primary,
  press = false,
  children,
}: Content & { href: string; primary?: boolean; press?: boolean }) {
  const control = usePress<HTMLAnchorElement>(press);

  return (
    <a
      ref={control}
      href={href}
      data-press={press || undefined}
      className={primary ? "button primary" : "button"}
    >
      {children}
    </a>
  );
}
