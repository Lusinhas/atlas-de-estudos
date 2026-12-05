import type { Catalog } from "../data";

export function Fields({ data }: { data: Catalog }) {
  return (
    <>
      <label className="field">
        Banca
        <select name="banca">
          <option value="">Todas as bancas</option>
          {data.institutions.map(({ slug, shortName }) => (
            <option key={slug} value={slug}>
              {shortName}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        Disciplina
        <select name="disciplina">
          <option value="">Todas as disciplinas</option>
          {data.subjects.map(({ slug, name }) => (
            <option key={slug} value={slug}>
              {name}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        Número de questões
        <input
          type="number"
          name="quantidade"
          min="1"
          max="60"
          defaultValue="10"
          required
        />
      </label>
      <label className="field">
        Duração (minutos)
        <input
          type="number"
          name="duracao"
          min="1"
          max="300"
          defaultValue="30"
          required
        />
      </label>
    </>
  );
}
