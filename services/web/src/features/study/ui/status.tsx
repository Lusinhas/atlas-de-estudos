import { Button } from "../../../ui/styles";
import type { useResource } from "../data";

export function Status({
  source,
  empty,
}: {
  source: ReturnType<typeof useResource>;
  empty?: string;
}) {
  if (source.pending) {
    return (
      <p className="study-notice" role="status">
        Carregando o acervo…
      </p>
    );
  }

  if (source.error) {
    return (
      <div className="study-notice" role="alert">
        <p>{source.error}</p>
        <Button variant="secondary" onClick={source.retry}>
          Tentar novamente
        </Button>
      </div>
    );
  }

  return empty ? (
    <p className="study-notice" role="status">
      {empty}
    </p>
  ) : null;
}
