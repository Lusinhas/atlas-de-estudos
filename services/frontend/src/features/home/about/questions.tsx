import { ButtonLink, Icon } from "~/ui/elements";
import { illustrationCredit } from "~/ui/media";
import { type Access, entries } from "./entries";

export function Questions({ access }: { access?: Access }) {
  const items = entries(access);

  return (
    <section className="about" aria-labelledby="sobre-o-atlas">
      <div className="wrap faqs">
        <div className="faq-art">
          <h2 id="sobre-o-atlas">Sobre o Atlas</h2>
          <p>
            De onde vêm as questões, o que fica guardado no seu aparelho e quem fez cada
            parte do acervo.
          </p>
          <a className="faq-credit" href={illustrationCredit.worksUrl}>
            <Icon name="license" size={16} />
            Ver créditos das artes
          </a>
        </div>
        <div className="faq-items">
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
      </div>
    </section>
  );
}
