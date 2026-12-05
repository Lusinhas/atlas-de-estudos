import type { EssayRepertoireSummaryDto } from "@atlas/core";

import { attachment } from "@/application/data";
import { Disclosure, Icon } from "@/ui";

import { Examples } from "./examples";

export function Reference({ item }: { item: EssayRepertoireSummaryDto }) {
  const url = attachment(item.sourceUrl);
  const publisher = url?.startsWith("http")
    ? new URL(url).hostname.replace(/^www\./, "")
    : "";

  return (
    <Disclosure
      className="referenceCard"
      title={
        <span className="referenceLabel">
          {item.author && <small>{item.author}</small>}
          <strong>{item.name}</strong>
        </span>
      }
    >
      <article className="referenceBody" aria-label={item.name}>
        <p className="referenceIdea">{item.idea}</p>
        <Examples uses={item.uses} />
        {(item.limits || url) && (
          <footer className="referenceEnd">
            {item.limits && (
              <div className="referenceLimits">
                <h3>Alcance da referência</h3>
                <p>{item.limits}</p>
              </div>
            )}
            {url && (
              <div className="referencePublication">
                {publisher && (
                  <span className="referencePublisher">
                    <Icon name="exam" size={16} /> {publisher}
                  </span>
                )}
                <a
                  className="referenceSource"
                  href={url}
                  data-relief=""
                  rel="noopener noreferrer"
                  target="_blank"
                  aria-label="Consultar fonte (abre em nova aba)"
                >
                  Consultar fonte <Icon name="arrow" size={16} />
                </a>
              </div>
            )}
          </footer>
        )}
      </article>
    </Disclosure>
  );
}
