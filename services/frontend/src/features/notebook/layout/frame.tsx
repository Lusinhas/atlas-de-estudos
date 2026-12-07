import type { ReactNode } from "react";
import { Tools } from "./tools";

type Props = {
  path: string;
  rail?: ReactNode;
  children: ReactNode;
};

export function Layout({ path, rail, children }: Props) {
  return (
    <div className="nb-layout">
      <div className="nb-main">{children}</div>
      <aside className="nb-rail" aria-label="Painéis do caderno">
        {rail}
        <Tools path={path} />
      </aside>
    </div>
  );
}
