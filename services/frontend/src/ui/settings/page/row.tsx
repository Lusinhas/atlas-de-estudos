import { type ChangeEvent, type ReactNode, useState } from "react";

interface RowProps {
  id: string;
  title: string;
  description?: ReactNode;
  children?: ReactNode;
  tone?: "danger";
  layout?: "stack";
}

interface SwitchProps {
  name: string;
  title: string;
  description?: ReactNode;
  checked?: boolean;
  defaultChecked?: boolean;
  disabled?: boolean;
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
}

export function SettingRow(props: RowProps) {
  const { id, title, description, children } = props;

  return (
    <div className="setting" id={id} data-tone={props.tone} data-layout={props.layout}>
      <div className="setting-text">
        <h3 className="setting-title" id={`${id}-titulo`}>
          {title}
        </h3>
        {description && (
          <p className="setting-description" id={`${id}-descricao`}>
            {description}
          </p>
        )}
      </div>
      {children && <div className="setting-control">{children}</div>}
    </div>
  );
}

export function SettingSwitch(props: SwitchProps) {
  const id = `ajuste-${props.name}`;
  const [own, setOwn] = useState(props.defaultChecked ?? false);
  const checked = props.checked ?? own;

  function change(event: ChangeEvent<HTMLInputElement>) {
    setOwn(event.target.checked);
    props.onChange?.(event);
  }

  return (
    <label className="setting setting-switch" htmlFor={id}>
      <span className="setting-text">
        <span className="setting-title" id={`${id}-titulo`}>
          {props.title}
        </span>
        {props.description && (
          <span className="setting-description" id={`${id}-descricao`}>
            {props.description}
          </span>
        )}
      </span>
      <span className="setting-control">
        <input
          id={id}
          type="checkbox"
          role="switch"
          name={props.name}
          checked={checked}
          aria-checked={checked}
          disabled={props.disabled}
          onChange={change}
          aria-labelledby={`${id}-titulo`}
          aria-describedby={props.description ? `${id}-descricao` : undefined}
        />
      </span>
    </label>
  );
}
