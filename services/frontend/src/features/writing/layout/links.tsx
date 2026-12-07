import type { ReactNode } from "react";
import { AtlasIcon } from "~/ui/elements";

interface ExternalProps {
  href?: string;
  label?: string;
  className?: string;
  children: ReactNode;
}

export function webAddress(href?: string) {
  return href && /^https?:\/\//i.test(href) ? href : undefined;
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
      <AtlasIcon name="externalFile" size={16} />
    </a>
  );
}
