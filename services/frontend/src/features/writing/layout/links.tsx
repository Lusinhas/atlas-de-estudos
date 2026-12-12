import type { ReactNode } from "react";
import { Icon } from "~/ui/elements";
import { webAddress } from "~/ui/practice";

interface ExternalProps {
  href?: string;
  label?: string;
  className?: string;
  children: ReactNode;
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
