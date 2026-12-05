import { createElement } from "react";
import { type RouteObject, useRoutes } from "react-router";
import { Lessons, Search } from "./catalog";
import { Exam, Exams, Question, Questions } from "./exams";
import { Course, Lesson } from "./reading";
import { Track, Tracks } from "./training";
import { Writing, WritingDetail } from "./writing";

export const studyRoutes: RouteObject[] = [
  { path: "/aulas", element: createElement(Lessons) },
  { path: "/aulas/curso/:course", element: createElement(Course) },
  { path: "/cursos/:course", element: createElement(Course) },
  { path: "/aulas/:course/:lesson", element: createElement(Lesson) },
  { path: "/aulas/leitura/:lesson", element: createElement(Lesson) },
  { path: "/aulas/:course", element: createElement(Course) },
  { path: "/questoes", element: createElement(Questions) },
  { path: "/questoes/:question", element: createElement(Question) },
  { path: "/provas", element: createElement(Exams) },
  { path: "/provas/:exam", element: createElement(Exam) },
  { path: "/provas/:institution/:year", element: createElement(Exam) },
  { path: "/redacoes", element: createElement(Writing) },
  { path: "/redacoes/:article", element: createElement(WritingDetail) },
  { path: "/redacoes/modelos", element: createElement(Writing, { shelf: "model" }) },
  {
    path: "/redacoes/modelos/:article",
    element: createElement(WritingDetail, { shelf: "model" }),
  },
  {
    path: "/redacoes/repertorios",
    element: createElement(Writing, { shelf: "reference" }),
  },
  {
    path: "/redacoes/repertorios/:article",
    element: createElement(WritingDetail, { shelf: "reference" }),
  },
  { path: "/treinos", element: createElement(Tracks) },
  { path: "/treinos/estrategias", element: createElement(Lessons, { strategy: true }) },
  {
    path: "/treinos/estrategias/:lesson",
    element: createElement(Lesson, { strategy: true }),
  },
  { path: "/treinos/:track", element: createElement(Track) },
  { path: "/busca", element: createElement(Search) },
];

export function StudyRoutes() {
  return useRoutes(studyRoutes);
}
