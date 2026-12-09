import type { Route } from "./+types/categorias";
import CategoriasTemplate from "~/templates/categorias";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Categorias — CatalogAI" },
    { name: "description", content: "Gerenciamento de categorias" },
  ];
}

export default function Categorias() {
  return <CategoriasTemplate />;
}
