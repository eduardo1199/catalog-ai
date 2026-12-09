import type { Route } from "./+types/produtos";
import ProdutosTemplate from "~/templates/produtos";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Produtos — CatalogAI" },
    { name: "description", content: "Catálogo de produtos" },
  ];
}

export default function Produtos() {
  return <ProdutosTemplate />;
}
