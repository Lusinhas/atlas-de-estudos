import { Icon, type SymbolName } from "@/ui/symbols";

interface LabelProps {
  name: SymbolName;
  label: string;
}

export function TabLabel({ name, label }: LabelProps) {
  return (
    <>
      <Icon name={name} size={16} />
      <span className="tabLabel">{label}</span>
    </>
  );
}

export function TabPaint({ name, label }: LabelProps) {
  return (
    <span className="tabInk" aria-hidden="true" inert>
      <span className="tabMark">
        <span className="tabMirror">
          <TabLabel name={name} label={label} />
        </span>
      </span>
    </span>
  );
}
