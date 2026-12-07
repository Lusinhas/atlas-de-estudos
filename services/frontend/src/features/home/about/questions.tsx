import { AtlasIcon, ButtonLink } from "~/ui/elements";
import { type Access, entries } from "./entries";

export function Questions({ access }: { access?: Access }) {
  const items = entries(access);

  return (
    <section className="wrap faqs" aria-labelledby="sobre-o-atlas">
      <div className="faq-art">
        <h2 id="sobre-o-atlas">Sobre o Atlas</h2>
        <img
          loading="lazy"
          decoding="async"
          width={128}
          height={128}
          src="/art/sections/home-faq.png"
          alt=""
        />
      </div>
      <div className="faq-items">
        <h3>Dúvidas frequentes</h3>
        {items.map(([icon, title, text, link, href]) => (
          <details key={icon} className="disclosure" data-panel-colors>
            <summary>
              <span className="faq-label">
                <span className="faq-icon">
                  <AtlasIcon name={icon} size={16} />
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
