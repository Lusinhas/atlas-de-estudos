import { Journal } from "../guide/journal";
import { Questions } from "../guide/questions";
import { Subjects } from "../guide/subjects";
import { Hero } from "./hero";

export default function Home() {
  return (
    <>
      <Hero />
      <Subjects />
      <Journal />
      <Questions />
    </>
  );
}
