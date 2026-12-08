import { type ReactNode, useId, useState } from "react";
import { Problem } from "~/features/editor/controls";
import type { Row } from "~/features/editor/session/state";
import { useSite } from "~/ui/brand";
import { Icon } from "~/ui/elements";
import { labels, models, Scene } from "~/ui/scene";
import {
  initialPreview,
  initialSelection,
  type Preview,
  type Selection,
} from "./choice";
import { Upload } from "./upload";

interface PickerProps {
  record?: Row;
  resource: string;
  token: string;
  problem?: string;
}

interface GridProps {
  current: Selection;
  preview?: Preview;
  choose: (value: Selection) => void;
}

interface OptionProps extends Omit<GridProps, "preview"> {
  value: Selection;
  label: string;
  children: ReactNode;
}

const fallbacks: Record<string, (name: string) => string> = {
  areas: (name) => `Sem ícone, o site mostra o ícone neutro do ${name}.`,
  courses: () => "Sem ícone, o site mostra o ícone da categoria.",
};

export function IconPicker({ record, resource, token, problem }: PickerProps) {
  const { shortName } = useSite();
  const id = useId();
  const [current, setCurrent] = useState(() => initialSelection(record));
  const [preview, setPreview] = useState(() => initialPreview(record));
  const notes = [`${id}-hint`, problem && `${id}-problem`].filter(Boolean);
  const saved = !!preview && preview.id === record?.iconAssetId;

  return (
    <fieldset className="icon-picker" aria-describedby={notes.join(" ")}>
      <legend className="visually-hidden">Ícone</legend>
      <div className="icon-body">
        <p className="hint" id={`${id}-hint`}>
          {hint(fallbacks[resource]?.(shortName))}
        </p>
        <Grid current={current} preview={preview} choose={setCurrent} />
        {current === "image" && (
          <Upload token={token} preview={preview} saved={saved} accept={setPreview} />
        )}
        <input type="hidden" name="iconAssetId" value={preview?.id ?? ""} />
        <input type="hidden" name="iconAssetUrl" value={preview?.url ?? ""} />
        <input type="hidden" name="iconAssetAlt" value={preview?.alt ?? ""} />
        {problem && <Problem id={`${id}-problem`} message={problem} />}
      </div>
    </fieldset>
  );
}

function hint(fallback?: string) {
  const intro = "Escolha um objeto 3D ou envie uma imagem própria.";

  return fallback ? `${intro} ${fallback}` : intro;
}

function Grid({ current, preview, choose }: GridProps) {
  const option = { current, choose };

  return (
    <div className="icon-grid">
      {models.map((model) => (
        <Option key={model} value={model} label={labels[model]} {...option}>
          <Scene model={model} still size={56} />
        </Option>
      ))}
      <Option value="image" label="Imagem própria" {...option}>
        {preview ? (
          <img src={preview.url} alt="" />
        ) : (
          <Icon name="externalFile" size={32} />
        )}
      </Option>
      <Option value="none" label="Sem ícone" {...option}>
        <Icon name="close" size={24} />
      </Option>
    </div>
  );
}

function Option({ value, label, current, choose, children }: OptionProps) {
  return (
    <label className="icon-option">
      <input
        type="radio"
        name="icon"
        value={value}
        checked={current === value}
        onChange={() => choose(value)}
      />
      <span className="icon-face" aria-hidden="true">
        {children}
      </span>
      <span className="icon-name">{label}</span>
    </label>
  );
}
