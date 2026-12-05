import {
  type FormEventHandler,
  type ReactNode,
  type Ref,
  useSyncExternalStore,
} from "react";

export interface ClientFormProps {
  ref?: Ref<HTMLFormElement>;
  className: string;
  onSubmit: FormEventHandler<HTMLFormElement>;
  children: ReactNode;
}

const subscribe = () => () => undefined;

const browser = () => true;

const server = () => false;

export function ClientForm({ ref, className, onSubmit, children }: ClientFormProps) {
  const ready = useSyncExternalStore(subscribe, browser, server);

  return (
    <form ref={ref} method="post" className={className} onSubmit={onSubmit}>
      <fieldset className="clientFields stack" disabled={!ready}>
        {children}
      </fieldset>
      <noscript>Ative o JavaScript neste navegador para usar este formulário.</noscript>
    </form>
  );
}
