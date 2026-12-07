import { WritingFrame } from "~/features/writing/layout";
import { Banner } from "~/ui/practice";

export function MissingActivity() {
  return (
    <WritingFrame label="Oficina de redação" back="/redacoes">
      <Banner
        eyebrow="Oficina de redação"
        title="Atividade não encontrada"
        description="Confira o endereço ou volte à oficina para escolher uma proposta."
      >
        <div className="actions">
          <a className="button primary" href="/redacoes">
            Voltar à oficina de redação
          </a>
        </div>
      </Banner>
    </WritingFrame>
  );
}
