import { Button } from "../../../../ui/styles";

export function ConfirmRemoval({
  busy,
  remove,
  cancel,
}: {
  busy: boolean;
  remove: () => Promise<void>;
  cancel: () => void;
}) {
  return (
    <fieldset>
      <legend>Remover esta anotação?</legend>
      <div className="actions">
        <Button type="button" disabled={busy} onClick={() => void remove()}>
          Confirmar remoção
        </Button>
        <Button type="button" variant="secondary" onClick={cancel}>
          Cancelar remoção
        </Button>
      </div>
    </fieldset>
  );
}
