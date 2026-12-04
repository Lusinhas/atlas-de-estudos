import { Icon } from "@/ui";
import type { SymbolName } from "@/ui/symbols";
import { ImportFrame } from "./frame";
import type { ImportNotice } from "./state";

const symbols = {
  checking: "exam",
  progress: "exchange",
  paused: "clock",
  done: "check",
  error: "notice",
} satisfies Record<ImportNotice["phase"], SymbolName>;

export function ImportMessage({ phase, text, visible }: ImportNotice) {
  const announcement = phase === "progress" ? "Importação em andamento." : text;

  return (
    <>
      <p className="importAnnouncement" role="status" aria-atomic="true">
        {visible ? announcement : ""}
      </p>
      <ImportFrame className="importMessage" phase={phase} visible={visible}>
        <div className="importCaption" aria-hidden="true">
          <Icon name={symbols[phase]} size={18} />
          <p key={phase === "progress" ? phase : text}>{text}</p>
        </div>
      </ImportFrame>
    </>
  );
}
