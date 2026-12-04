import { type Definition, EditorialInputError } from "../contracts";

export function bindings(definition: Definition, inputs: readonly unknown[]) {
  const seen = new Set<string>();
  const keyFields = definition.fields.filter(({ column }) =>
    definition.keys.includes(column),
  );
  const rows = inputs.map((input) => {
    const result = definition.schema.safeParse(input);

    if (!result.success) {
      throw new EditorialInputError("Registro editorial inválido.", {
        cause: result.error,
      });
    }

    const key = JSON.stringify(keyFields.map(({ property }) => result.data[property]));

    if (seen.has(key)) {
      throw new EditorialInputError("Identificador editorial duplicado na parte.");
    }

    seen.add(key);

    return definition.fields.map(({ property }) => result.data[property]);
  });

  return { rows, keys: `[${[...seen].join(",")}]` };
}
