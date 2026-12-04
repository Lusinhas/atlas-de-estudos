import { Button, Page } from "@/ui";

export default function Missing() {
  return (
    <Page
      title="Página não encontrada"
      description="Este endereço não corresponde a uma página do Atlas."
      action={
        <div className="actions">
          <Button to="/">Voltar ao início</Button>
          <Button variant="light" to="/busca">
            Buscar no acervo
          </Button>
        </div>
      }
    />
  );
}
