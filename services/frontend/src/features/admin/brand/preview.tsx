import type { ReactNode } from "react";
import { defaultIcons } from "~/ui/brand";
import { SettingRow } from "~/ui/settings";
import type { Draft } from "./model";

export function Preview({ draft }: { draft: Draft }) {
  const source = draft.icon?.url ?? defaultIcons.favicon;
  const short = draft.shortName.trim();
  const tab = `Biblioteca de aulas · ${draft.name.trim()}`;
  const mark = (size: number) => (
    <img
      key={source}
      className="arrive"
      src={source}
      width={size}
      height={size}
      alt=""
    />
  );

  return (
    <SettingRow
      id="identidade-previa"
      title="Prévia"
      description="Confira como o nome e o ícone vão aparecer antes de salvar."
      layout="stack"
    >
      <div className="brand-preview">
        <Sample caption="Barra superior" kind="bar">
          <span className="brand-sample-bar">
            <span className="brand">
              {mark(28)}
              <span className="brand-name">{short}</span>
            </span>
          </span>
        </Sample>
        <Sample caption="Aba do navegador" kind="tab">
          <span className="brand-sample-tab">
            {mark(16)}
            <span className="brand-sample-title">{tab}</span>
          </span>
        </Sample>
        <Sample caption="Tela inicial do celular" kind="app">
          {mark(48)}
          <span className="brand-sample-title">{short}</span>
        </Sample>
      </div>
    </SettingRow>
  );
}

interface SampleProps {
  caption: string;
  kind: "bar" | "tab" | "app";
  children: ReactNode;
}

function Sample({ caption, kind, children }: SampleProps) {
  return (
    <figure className="brand-sample" data-kind={kind}>
      <div className="brand-sample-frame">{children}</div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}
