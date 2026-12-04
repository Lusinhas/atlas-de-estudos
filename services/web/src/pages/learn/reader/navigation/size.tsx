import { useEffect, useState } from "react";

const sizes = {
  compacto: "compacto",
  padrao: "padrão",
  amplo: "amplo",
} as const;

type Size = keyof typeof sizes;

const preference = "atlas-tamanho-do-texto";

export function useTextSize() {
  const [size, setSize] = useState<Size>("padrao");

  useEffect(() => {
    try {
      const stored = localStorage.getItem(preference);

      if (stored === "compacto" || stored === "padrao" || stored === "amplo") {
        setSize(stored);
      }
    } catch {
      return;
    }
  }, []);

  function select(value: Size) {
    setSize(value);

    try {
      localStorage.setItem(preference, value);
    } catch {
      return;
    }
  }

  return { size, select };
}

export function TextSize({ size, select }: ReturnType<typeof useTextSize>) {
  return (
    <fieldset className="lessonSize">
      <legend>Tamanho do texto</legend>
      {(Object.keys(sizes) as Size[]).map((key) => (
        <button
          type="button"
          key={key}
          aria-label={`Texto ${sizes[key]}`}
          aria-pressed={size === key}
          onClick={() => select(key)}
        >
          A
        </button>
      ))}
    </fieldset>
  );
}
