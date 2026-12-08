import { type ChangeEvent, useEffect, useRef, useState } from "react";
import { Problem } from "~/features/editor/controls";
import { defaultIcons, nameLimit, shortLimit } from "~/ui/brand";
import { Icon } from "~/ui/elements";
import { squareImage } from "~/ui/media";
import { SettingRow } from "~/ui/settings";
import type { Draft, Field } from "./model";

type Change = (next: Partial<Draft>) => void;

interface TextProps {
  field: Field;
  draft: Draft;
  problem?: string;
  change: Change;
}

const texts: Record<Field, [title: string, description: string, limit: number]> = {
  name: [
    "Nome completo",
    "Aparece no título das páginas, na aba do navegador e nos favoritos.",
    nameLimit,
  ],
  shortName: [
    "Nome curto",
    "Aparece ao lado do ícone, nos menus e sob o ícone no celular.",
    shortLimit,
  ],
};

const iconRules =
  "PNG, JPEG ou WebP com pelo menos 192 px de lado. Imagens retangulares são " +
  "recortadas no centro e reduzidas para até 512 px antes do envio.";

export function TextRow({ field, draft, problem, change }: TextProps) {
  const [title, description, limit] = texts[field];
  const id = `identidade-${field}`;
  const notes = [`${id}-descricao`, problem && `${id}-problema`].filter(Boolean);

  return (
    <SettingRow id={id} title={title} description={description} layout="stack">
      <input
        id={`${id}-campo`}
        type="text"
        value={draft[field]}
        maxLength={limit}
        autoComplete="off"
        aria-labelledby={`${id}-titulo`}
        aria-describedby={notes.join(" ")}
        aria-invalid={problem ? true : undefined}
        onChange={(event) => change({ [field]: event.currentTarget.value })}
      />
      {problem && <Problem id={`${id}-problema`} message={problem} />}
    </SettingRow>
  );
}

export function IconRow({ draft, change }: { draft: Draft; change: Change }) {
  const id = "identidade-icone";
  const { problem, busy, choose } = useIconChoice(change);
  const notes = [`${id}-descricao`, `${id}-situacao`, problem && `${id}-problema`];

  return (
    <SettingRow id={id} title="Ícone" description={iconRules} layout="stack">
      <div className="brand-icon">
        <span className="brand-tile">
          <img
            key={draft.icon?.url ?? "padrao"}
            className="arrive"
            src={draft.icon?.url ?? defaultIcons.favicon}
            alt=""
          />
        </span>
        <div className="brand-choice">
          <input
            id={`${id}-campo`}
            className="visually-hidden"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            aria-labelledby={`${id}-titulo`}
            aria-describedby={notes.filter(Boolean).join(" ")}
            aria-invalid={problem ? true : undefined}
            aria-busy={busy || undefined}
            onChange={choose}
          />
          <div className="brand-actions">
            <label className="button" htmlFor={`${id}-campo`}>
              <Icon name="upload" size={16} />
              Escolher imagem
            </label>
            {draft.icon && (
              <button
                type="button"
                className="button quiet arrive"
                onClick={() => change({ icon: null })}
              >
                <Icon name="refresh" size={16} />
                Usar o ícone padrão
              </button>
            )}
          </div>
          <p className="brand-status" id={`${id}-situacao`} role="status">
            {iconStatus(draft.icon, busy)}
          </p>
        </div>
      </div>
      {problem && <Problem id={`${id}-problema`} message={problem} />}
    </SettingRow>
  );
}

function iconStatus(icon: Draft["icon"], busy: boolean) {
  if (busy) {
    return "Preparando a imagem…";
  }

  if (!icon) {
    return "Símbolo padrão, sem imagem enviada.";
  }

  const size = `${icon.width} × ${icon.height} px`;

  return "blob" in icon
    ? `Imagem nova de ${size}, ainda não salva.`
    : `Ícone personalizado de ${size}.`;
}

function useIconChoice(change: Change) {
  const [problem, setProblem] = useState<string>();
  const [busy, setBusy] = useState(false);
  const created = useCreated();

  async function choose(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];

    if (!file) {
      return;
    }

    setBusy(true);
    setProblem(undefined);

    try {
      change({ icon: created(await squareImage(file)) });
    } catch (error) {
      setProblem((error as Error).message);
    } finally {
      setBusy(false);
      input.value = "";
    }
  }

  return { problem, busy, choose };
}

function useCreated() {
  const urls = useRef(new Set<string>());

  useEffect(() => {
    const current = urls.current;

    return () => {
      for (const url of current) {
        URL.revokeObjectURL(url);
      }
    };
  }, []);

  return <T extends { url: string }>(image: T) => {
    urls.current.add(image.url);

    return image;
  };
}
