export type Task = "due" | "mistakes";

export interface Layout {
  resume: number;
  today: Task[];
}

const name = "atlas_home";
const flags: Record<Task, number> = { due: 1, mistakes: 2 };
const rows = 3;

export function readLayout(header: string | null | undefined, student?: string) {
  const owner = ownerOf(student);
  const value = cookie(header ?? "");
  const [stored, resume, today] = value?.split(".") ?? [];

  if (!owner || stored !== owner) {
    return undefined;
  }

  return { resume: count(resume), today: tasks(Number(today)) };
}

export function rememberLayout(change: Partial<Layout>) {
  const student = document.documentElement.dataset.student;
  const owner = ownerOf(student);

  if (!owner) {
    return;
  }

  const current = readLayout(document.cookie, student);
  const next = { resume: rows, today: [], ...current, ...change };
  const mask = next.today.reduce((sum, task) => sum + flags[task], 0);
  const secure = location.protocol === "https:" ? "; Secure" : "";
  const value = `${owner}.${Math.min(next.resume, rows)}.${mask}`;

  document.cookie = `${name}=${value}; Max-Age=31536000; Path=/; SameSite=Lax${secure}`;
}

function cookie(header: string) {
  const prefix = `${name}=`;

  return header
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(prefix))
    ?.slice(prefix.length);
}

function ownerOf(student?: string) {
  return student?.replace(/[^\w-]/g, "").slice(0, 8) || undefined;
}

function count(value?: string) {
  const parsed = Number(value);

  return Number.isInteger(parsed) && parsed >= 0 ? Math.min(parsed, rows) : rows;
}

function tasks(mask: number) {
  const known = Number.isInteger(mask) ? mask : 0;

  return (Object.keys(flags) as Task[]).filter((task) => known & flags[task]);
}
