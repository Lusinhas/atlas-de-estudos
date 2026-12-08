import { Icon } from "~/ui/elements";

export function signInHref(path: string) {
  return `/?${new URLSearchParams({ acesso: "entrar", next: path })}`;
}

export function SignIn({ path, label }: { path: string; label: string }) {
  return (
    <a className="button pr-visitor" href={signInHref(path)}>
      <Icon name="login" size={16} />
      {label}
    </a>
  );
}

export function KeepNote({ path }: { path: string }) {
  return (
    <p className="pr-keep pr-visitor">
      <Icon name="notebook" size={16} />
      <span>
        <a href={signInHref(path)}>Entre</a> para guardar seu progresso no caderno.
      </span>
    </p>
  );
}
