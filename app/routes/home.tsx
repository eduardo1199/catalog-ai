import type { Route } from "./+types/home";
import HomeTemplate from "../templates/home";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "CatalogAI" },
    { name: "description", content: "CatalogAI — Cadastro Inteligente de Produtos" },
  ];
}

export default function Home() {
  return <HomeTemplate />;
}
