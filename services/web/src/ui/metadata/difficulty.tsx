const levels: Record<string, [string, number]> = {
  facil: ["Fácil", 1],
  medio: ["Média", 2],
  dificil: ["Difícil", 3],
};

export function Difficulty({ value }: { value?: string | null }) {
  const level = value && Object.hasOwn(levels, value) ? levels[value] : undefined;

  if (!level) {
    return null;
  }

  const [title, count] = level;

  return (
    <span
      className="difficultyLevel"
      data-level={value}
      role="img"
      aria-label={`Dificuldade ${title.toLocaleLowerCase("pt-BR")}`}
    >
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
        {[1, 2, 3].map((bar) => (
          <rect
            key={bar}
            x={1 + 5 * (bar - 1)}
            y={13 - 3 * bar}
            width="3"
            height={3 * bar}
            rx="0.6"
            fill={bar <= count ? "currentColor" : "none"}
            stroke="currentColor"
          />
        ))}
      </svg>
      {title}
    </span>
  );
}
