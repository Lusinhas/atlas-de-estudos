import { About } from "../about";
import { Hero } from "./hero";
import { NotebookCard } from "./notebook";
import { Studies } from "./studies";

export function Home() {
  return (
    <>
      <Hero />
      <div className="atlas-container atlas-home-body">
        <Studies />
        <NotebookCard />
        <About />
      </div>
    </>
  );
}
