import { createContext, type ReactNode, useContext } from "react";
import type { Block, Study } from "~/features/lesson/publication";
import { capturedProse } from "./capture";
import { proseRules, type Rules, staticBlock } from "./eligible";
import type { ProseRecord } from "./record";

interface Scope {
  record: ProseRecord;
  content: Block[];
  positions: Map<Block, number>;
  rules: Rules;
}

interface ScopeProps {
  content?: Block[];
  study: Study;
  slug: string;
  children: ReactNode;
}

export interface Prose {
  key: string;
  html?: string;
}

const Recorder = createContext<ProseRecord | undefined>(undefined);
const Current = createContext<Scope | undefined>(undefined);

export const ProseRecorder = Recorder.Provider;

export function ProseScope({ content, study, slug, children }: ScopeProps) {
  const record = useContext(Recorder);

  if (!record || !content) {
    return children;
  }

  const positions = new Map<Block, number>();
  const rules = proseRules(study, slug);

  content.forEach((block, index) => {
    if (!positions.has(block)) {
      positions.set(block, index);
    }
  });

  const scope = { record, content, positions, rules };

  return <Current.Provider value={scope}>{children}</Current.Provider>;
}

export function ProseCopy({ prose }: { prose: Prose }) {
  const html = { __html: prose.html ?? "" };

  return <div className="rich" data-prose={prose.key} dangerouslySetInnerHTML={html} />;
}

export function useProse(blocks: Block[]): Prose | undefined {
  const scope = useContext(Current);

  if (!blocks.length) {
    return undefined;
  }

  return scope ? recorded(scope, blocks) : hydrated(blocks);
}

function recorded(scope: Scope, blocks: Block[]): Prose | undefined {
  const indexes = blocks.map((block) => scope.positions.get(block));
  const known = indexes.every((index) => index !== undefined);

  if (!known || !blocks.every((block) => staticBlock(block, scope.rules))) {
    return undefined;
  }

  scope.record.take(scope.content, indexes);

  return { key: String(indexes[0]) };
}

function hydrated(blocks: Block[]): Prose | undefined {
  const marks = blocks.map((block) => block.prose);

  if (!marks.every((mark) => typeof mark === "number")) {
    return undefined;
  }

  const key = String(marks[0]);

  return { key, html: capturedProse(key) };
}
