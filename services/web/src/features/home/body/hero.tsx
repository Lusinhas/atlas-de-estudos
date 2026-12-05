import { Icon } from "../../../ui/shell";
import { Button } from "../../../ui/styles";

export function Hero() {
  return (
    <section className="atlas-hero">
      <div className="atlas-container atlas-hero-inner">
        <div className="atlas-hero-copy">
          <h1>
            Seu mundo
            <br />
            de <strong>estudos.</strong>
          </h1>
          <p>
            Aulas, questões comentadas e provas originais dos vestibulares brasileiros.
            Um só lugar para entender, praticar e revisar.
          </p>
          <div className="atlas-hero-actions">
            <Button href="#plataforma">
              Conhecer o Atlas <Icon name="arrow" size={18} />
            </Button>
            <Button href="/aulas" variant="secondary">
              <Icon name="book" size={18} /> Explorar aulas
            </Button>
          </div>
        </div>
        <div className="atlas-hero-frame" aria-hidden="true">
          <div className="atlas-hero-picture">
            <img src="/art/sections/student.png" alt="" />
          </div>
        </div>
      </div>
    </section>
  );
}
