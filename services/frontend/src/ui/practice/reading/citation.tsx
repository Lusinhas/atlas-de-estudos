import { Prose } from "~/ui/content/prose";
import { webAddress } from "~/ui/practice/layout";

interface CitationProps {
  text?: string;
  href?: string;
}

export function Citation({ text, href }: CitationProps) {
  const address = webAddress(href);
  const label = `Ver fonte${text ? `: ${text}` : ""} (abre em nova aba)`;

  return (
    <>
      {text && <Prose compact="citation" text={text} />}
      {address && (
        <>
          {" "}
          <a
            className="source-link"
            href={address}
            aria-label={label}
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
