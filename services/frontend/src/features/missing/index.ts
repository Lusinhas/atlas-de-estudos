import { data } from "react-router";

export { default } from "./screen";
export const loader = () => data(null, { status: 404 });

export const meta = () => [{ title: "Página não encontrada · Atlas de Estudos" }];
