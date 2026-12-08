import { More } from "~/ui/about";
import { AccountRow, type Viewer } from "~/ui/header/account";
import { currentSection } from "~/ui/header/order";
import { type SettingsMenu, SettingsNav } from "~/ui/settings";
import { Sections } from "./sections";

interface SideProps {
  path: string;
  viewer: Viewer;
  settings?: SettingsMenu;
}

export function Side({ path, viewer, settings }: SideProps) {
  return (
    <div id="secoes" className="side" popover="auto" data-mode={settings && "settings"}>
      <div className="side-inner">
        <div className="side-scroll">
          {settings ? (
            <SettingsNav menu={settings} path={path} />
          ) : (
            <Sections current={currentSection(path)} />
          )}
        </div>
        <div className="side-foot">
          <More editorial={viewer.editorial && !viewer.staff} />
          <AccountRow viewer={viewer} path={path} />
        </div>
      </div>
    </div>
  );
}
