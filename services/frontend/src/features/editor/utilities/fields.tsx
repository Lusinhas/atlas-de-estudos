import { Field } from "~/features/editor/controls";
import { useSite } from "~/ui/brand";

export function Asset() {
  const { shortName } = useSite();

  return (
    <>
      <Field
        label="Chave no acervo"
        name="key"
        className="editor-code"
        hint={`Opcional. Sem chave, o ${shortName} gera uma.`}
      />
      <Field
        label="Arquivo"
        name="file"
        type="file"
        required
        accept="image/png,image/jpeg,image/webp"
        hint="PNG, JPEG ou WebP com até 8 MiB."
      />
      <Field label="Texto alternativo" name="alt" span="wide" />
    </>
  );
}

export function Institution() {
  return (
    <>
      <Field label="Nome completo" name="name" span="wide" required />
      <Field label="Sigla" name="shortName" required />
      <Field
        label="Identificador na URL"
        name="slug"
        className="editor-code"
        placeholder="universidade-exemplo"
        required
      />
    </>
  );
}
