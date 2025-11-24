import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/login.index.tsx"),
  route("chat", "routes/chat.tsx"),
  route("upload", "routes/upload.tsx"),
  route("knowledge", "routes/knowledge.tsx"),
  route("workbench", "routes/workbench.tsx"),
  route("members", "routes/members.tsx"),
  route("home", "routes/home.tsx"),
  route("login", "routes/login.tsx"),
] satisfies RouteConfig;
