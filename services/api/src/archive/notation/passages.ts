import catalog from "../../../resources/notation.json";

type Field = "content" | "study";
type Text = string | string[];
type Path = (string | number)[];
interface Edit {
  path: Path;
  old: Text;
  new: Text;
}

const pages: Readonly<Record<string, Partial<Record<Field, Edit[]>>>> = catalog;

export function lessonNotation<T>(key: string | null, field: Field, value: T): T {
  const edits = key && Object.hasOwn(pages, key) ? pages[key]?.[field] : undefined;

  if (!edits || !value) {
    return value;
  }

  let result = value;

  for (const edit of edits) {
    const last = edit.path.at(-1);

    if (last === undefined || !matches(parentAt(value, edit.path)?.[last], edit.old)) {
      continue;
    }

    if (result === value) {
      result = structuredClone(value);
    }

    const target = parentAt(result, edit.path);

    if (target) {
      target[last] = Array.isArray(edit.new) ? [...edit.new] : edit.new;
    }
  }

  return result;
}

function parentAt(root: unknown, path: Path) {
  let current = root;

  for (let i = 0; i < path.length - 1; i++) {
    const field = path[i];

    if (
      field === undefined ||
      !current ||
      typeof current !== "object" ||
      !Object.hasOwn(current, field)
    ) {
      return;
    }

    current = (current as Record<string, unknown>)[field];
  }

  return current && typeof current === "object"
    ? (current as Record<string, unknown>)
    : undefined;
}

function matches(current: unknown, prior: Text) {
  return Array.isArray(prior)
    ? Array.isArray(current) &&
        current.length === prior.length &&
        prior.every((text, index) => current[index] === text)
    : current === prior;
}
