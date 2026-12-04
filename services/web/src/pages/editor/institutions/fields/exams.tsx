import { Button, Icon } from "@/ui";
import { PageAction } from "./paging";
import { useExams } from "./search";

export function ExamField({
  board,
  value,
  choose,
}: {
  board: string;
  value: string;
  choose(id: string): void;
}) {
  const { search, find, page, move, more, items, failed, refresh } = useExams(board);

  return (
    <>
      <label className="field">
        Buscar caderno da instituição
        <input
          type="search"
          value={search}
          disabled={!board}
          onChange={(e) => find(e.target.value)}
        />
      </label>
      <label className="field">
        Prova ou caderno
        <select
          name="examId"
          value={value}
          required
          onChange={(e) => choose(e.target.value)}
        >
          <option value="">Escolha a prova</option>
          {value && !items.items.some((item) => item.id === value) && (
            <option value={value}>Caderno vinculado</option>
          )}
          {items.items.map((item) => (
            <option key={item.id} value={item.id}>
              {item.year} · {item.booklet || item.title} · {item.phase}
            </option>
          ))}
        </select>
      </label>
      {board && (
        <div className="actions examPageActions">
          <PageAction
            visible={page > 1}
            label="Cadernos anteriores"
            move={() => move(page - 1)}
          />
          <PageAction
            visible={more}
            label="Mais cadernos"
            move={() => move(page + 1)}
          />
          <Button variant="light" onClick={refresh}>
            {failed ? "Tentar carregar cadernos" : "Atualizar cadernos"}
          </Button>
          <a
            className="button light"
            href={`/admin/provas?id=novo&instituicao=${encodeURIComponent(board)}`}
            target="_blank"
            rel="noreferrer"
          >
            <Icon name="plus" size={16} />
            Cadastrar prova em outra aba
          </a>
        </div>
      )}
    </>
  );
}
