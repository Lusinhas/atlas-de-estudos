import { AtlasIcon } from "~/ui/elements";

const words = ["Aulas", "Questões", "Provas", "Redações", "Treinos", "Caderno"];
const laps = 4;
const run = Array.from({ length: laps }, (_, lap) =>
  words.map((word) => ({ id: `${lap}-${word}`, word })),
).flat();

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
      {run.map(({ id, word }) => (
        <span key={id}>
          {word}
          <AtlasIcon name="down" size={16} />
        </span>
      ))}
    </span>
  );
}
