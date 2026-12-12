import { useSite } from "~/ui/brand";
import { ButtonLink, Icon } from "~/ui/elements";
import { type Access, entries } from "./entries";

export function Questions({ access }: { access?: Access }) {
  const { shortName } = useSite();
  const items = entries(shortName, access);
  const guest = access && !access.authenticated;

  return (
    <section
      className="sheet about"
      data-public={guest || undefined}
      data-area="study"
      aria-labelledby="sobre-o-atlas"
      data-glide=""
    >
      <header className="sheet-head">
        <h2 id="sobre-o-atlas">{`Sobre o ${shortName}`}</h2>
        {!guest && (
          <p className="meta">
            <span>Dúvidas frequentes</span>
          </p>
        )}
      </header>
      <div className="faq-list">
        {items.map(([icon, title, text, link, href]) => (
          <details key={icon} className="disclosure faq-item">
            <summary>
              <Icon name={icon} size={18} />
              <span className="faq-label">{title}</span>
              <Icon name="down" size={16} />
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
