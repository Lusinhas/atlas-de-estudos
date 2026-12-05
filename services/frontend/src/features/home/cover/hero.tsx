import { Art, Button, Icon } from "@/ui";

export function Hero() {
  return (
    <section className="hero">
      <div className="wrap heroGrid">
        <div className="heroWords">
          <h1>
            Seu mundo
            <br />
            de <em>estudos.</em>
          </h1>
          <p>
            Aulas, questões comentadas e provas originais dos vestibulares brasileiros.
            Um só lugar para entender, praticar e revisar.
          </p>
          <div className="actions">
            <Button to="#plataforma">
              Conhecer o Atlas <Icon name="arrow" />
            </Button>
            <Button to="/aulas" variant="light">
              <Icon name="book" /> Explorar aulas
            </Button>
          </div>
        </div>
        <figure className="poster">
          <div className="posterSheet">
            <Art name="studio" eager />
          </div>
        </figure>
      </div>
    </section>
  );
}
