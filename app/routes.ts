import {
  type RouteConfig,
  index,
  layout,
  route,
} from "@react-router/dev/routes";

export default [
  layout("layout/layout.tsx", [
    index("routes/home.tsx"),
    route("chat", "routes/chat.tsx"),
    route("products", "routes/produtos.tsx"),
    route("categories", "routes/categorias.tsx"),
  ]),
] satisfies RouteConfig;
