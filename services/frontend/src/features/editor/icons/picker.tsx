import { type ReactNode, useId, useState } from "react";
import { Problem } from "~/features/editor/controls";
import type { Row } from "~/features/editor/session/state";
import { useSite } from "~/ui/brand";
import { Icon } from "~/ui/elements";
import { labels, models, Scene } from "~/ui/scene";
import { initialPreview, initialSelection, type Selection } from "./choice";
import { Upload } from "./upload";

interface PickerProps {
  record?: Row;
  resource: string;
  token: string;
  problem?: string;
}

interface OptionProps {
  current: Selection;
  choose: (value: Selection) => void;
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
  const option = { current, choose: setCurrent };

  return (
    <fieldset className="icon-picker" aria-describedby={notes.join(" ")}>
      <legend className="visually-hidden">Ícone</legend>
      <div className="icon-body">
        <div className="icon-grid">
          {models.map((model) => (
            <Option key={model} value={model} label={labels[model]} {...option}>
              <Scene model={model} still size={48} />
            </Option>
          ))}
          <div className="icon-alternatives">
            <Option value="image" label="Imagem própria" {...option}>
              {preview ? (
                <img src={preview.url} alt="" />
              ) : (
                <Icon name="upload" size={20} />
              )}
            </Option>
            <Option value="none" label="Sem ícone" {...option}>
              <Icon name="close" size={20} />
            </Option>
          </div>
        </div>
        <p className="hint" id={`${id}-hint`} hidden={current === "image"}>
          {fallbacks[resource]?.(shortName)}
        </p>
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
      {current === value && (
        <span className="icon-tick" aria-hidden="true">
          <Icon name="correct" size={16} />
        </span>
      )}
    </label>
  );
}
