import type { Directory, Settings } from "~/features/editor/students/model";
import type { SiteSection } from "~/features/editor/visibility/model";
import type { StudentRole } from "~/features/identity/session/model";
import type { Site } from "~/ui/brand";

export type Row = Record<string, unknown>;

export interface EditorState {
  token?: string;
  students?: Directory;
  settings?: Settings;
  sections?: SiteSection[];
  identity?: Site;
  counts?: Record<string, number | null>;
  recent?: Row[];
  family?: Row[];
  prefill?: Row;
  role?: StudentRole;
  studentSession?: boolean;
  term?: string;
  username?: string;
  mode?: string;
  total?: number;
  section: string;
  id: string;
  item?: Row;
  items?: Row[];
  options?: Row[];
  page?: number;
  pageCount?: number;
}

export interface Tag {
  label: string;
  tone?: "success" | "warning" | "danger";
}

export function managesStudents(state: EditorState) {
  return !state.role || state.role === "admin";
}

export function publication(item?: Row): Tag {
  return item?.publishedAt
    ? { label: "Publicada", tone: "success" }
    : { label: "Rascunho", tone: "warning" };
}

export function transcription(item?: Row): Tag {
  const metadata = item?.metadata as
    | { transcription?: { status?: string } }
    | undefined;

  return metadata?.transcription?.status === "verified"
    ? { label: "Transcrição verificada", tone: "success" }
    : { label: "Conferência pendente", tone: "warning" };
}
