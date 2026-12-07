import { AtlasIcon } from "~/ui/elements";

const words = ["Aulas", "Questões", "Provas", "Redações", "Treinos", "Caderno"];

export function Marquee() {
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee-track">
        <Run />
        <Run />
      </div>
    </div>
  );
}

function Run() {
  return (
    <span className="marquee-run">
      {words.map((word) => (
        <span key={word}>
          {word}
          <AtlasIcon name="down" size={16} />
        </span>
      ))}
    </span>
  );
}
