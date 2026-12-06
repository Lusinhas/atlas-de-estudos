import { AtlasIcon, ButtonLink } from "~/ui/elements";
import { type Access, entries } from "./entries";

export function Questions({ access }: { access?: Access }) {
  const items = entries(access);

  return (
    <section className="wrap faqs" aria-labelledby="sobre-o-atlas">
      <h2 id="sobre-o-atlas">Sobre o Atlas</h2>
      <div className="faq-items">
        {items.map(([icon, title, text, link, href]) => (
          <details key={icon} className="disclosure">
            <summary>
              <span className="faq-label">
                <span className="faq-icon">
                  <AtlasIcon name={icon} size={19} />
                </span>
                {title}
              </span>
              <AtlasIcon name="down" size={16} />
            </summary>
            <div className="disclosure-content">
              <div className="faq-answer">
                <p>{text}</p>
                <ButtonLink href={href}>{link}</ButtonLink>
              </div>
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
