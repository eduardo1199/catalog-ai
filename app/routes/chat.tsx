import type { Route } from "./+types/chat";
import ChatTemplate from "~/templates/chat";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Chat IA — CatalogAI" },
    { name: "description", content: "Cadastro conversacional de produtos com IA" },
  ];
}

export default function Chat() {
  return <ChatTemplate />;
}
