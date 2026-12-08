import { More } from "~/ui/about";
import { currentSection, notebookTools } from "~/ui/header/order";
import { type SettingsMenu, SettingsNav } from "~/ui/settings";
import { AccountRow, type Viewer } from "./account";
import { Sections, SideLink } from "./sections";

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
            <>
              <Sections current={currentSection(path)} />
              {viewer.name && <Tools path={path} />}
            </>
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

function Tools({ path }: { path: string }) {
  return (
    <nav className="side-tools" aria-label="Seu caderno">
      <p className="menu-label">Seu caderno</p>
      <ul className="sections-rail">
        {notebookTools.map(([href, label, icon]) => (
          <li key={href}>
            <SideLink
              href={href}
              label={label}
              icon={icon}
              current={path === href}
              tip
            />
          </li>
        ))}
      </ul>
    </nav>
  );
}
