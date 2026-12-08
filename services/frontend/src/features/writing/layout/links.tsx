import type { ReactNode } from "react";
import { Prose } from "~/ui/content/prose";
import { Icon } from "~/ui/elements";
import { webAddress } from "~/ui/practice";

interface ExternalProps {
  href?: string;
  label?: string;
  className?: string;
  children: ReactNode;
}

interface CitationProps {
  text?: string;
  href?: string;
}

export function reference(board?: string, year?: number | string, theme?: string) {
  const facts = [
    ["Banca", board],
    ["Ano", year],
    ["Tema", theme],
  ];

  return facts
    .filter(([, value]) => value)
    .map(([label, value]) => `${label}: ${value}`);
}

export function sourceAddress(href?: string) {
  const source = href && URL.canParse(href) ? new URL(href) : null;

  return source && /^https?:$/.test(source.protocol)
    ? source.hostname.replace(/^www\./, "")
    : undefined;
}

export function External({ href, label, className, children }: ExternalProps) {
  const address = webAddress(href);

  if (!address) {
    return null;
  }

  return (
    <a
      className={className ?? "button"}
      href={address}
      aria-label={label}
      target="_blank"
      rel="noreferrer"
    >
      {children}
      <Icon name="externalFile" size={16} />
    </a>
  );
}

export function Citation({ text, href }: CitationProps) {
  const address = webAddress(href);
  const label = text ? `Ver fonte: ${text} (abre em nova aba)` : undefined;

  return (
    <>
      {text && <Prose compact="citation" text={text} />}
      {address && (
        <>
          {" "}
          <a
            className="wr-source"
            href={address}
            aria-label={label ?? "Ver fonte (abre em nova aba)"}
            target="_blank"
            rel="noreferrer"
          >
            Ver fonte
          </a>
        </>
      )}
    </>
  );
}
