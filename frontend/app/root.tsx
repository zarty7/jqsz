import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  NavLink,
  useLocation,
} from "react-router";
import { AuthProvider, useAuth } from "@/lib/auth";

import type { Route } from "./+types/root";
import "./app.css";

export const links: Route.LinksFunction = () => [
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  {
    rel: "preconnect",
    href: "https://fonts.gstatic.com",
    crossOrigin: "anonymous",
  },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap",
  },
];

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" className="dark">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body className="bg-gray-900 text-gray-100">
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

function AppShell() {
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    [
      "px-3 py-2 rounded-md text-sm",
      isActive ? "bg-gray-700 text-white" : "text-gray-300 hover:text-white hover:bg-gray-700",
    ].join(" ");

  const { pathname } = useLocation();
  const { isAuthenticated, logout, user } = useAuth();

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100">
      {pathname !== "/login" && (
      <header className="bg-gray-800 border-b border-gray-700">
        <div className="mx-auto max-w-6xl px-6 py-3 flex items-center justify-between">
          <a href="/" className="font-semibold text-white">EasyRAG</a>
          <nav className="flex items-center gap-2">
            <NavLink to="/workbench" className={linkClass} end>
              工作台
            </NavLink>
            <NavLink to="/knowledge" className={linkClass} end>
              知识库
            </NavLink>
            <NavLink to="/chat" className={linkClass} end>
              对话
            </NavLink>
            <NavLink to="/upload" className={linkClass} end>
              上传
            </NavLink>
            <NavLink to="/members" className={linkClass} end>
              会员资料
            </NavLink>
            {isAuthenticated ? (
              <button onClick={logout} className="px-3 py-2 rounded-md text-sm bg-gray-700 text-white">退出（{user?.name}）</button>
            ) : (
              <NavLink to="/login" className={linkClass} end>
                登录
              </NavLink>
            )}
          </nav>
        </div>
      </header>
      )}
      <main>
        <Outlet />
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let message = "Oops!";
  let details = "An unexpected error occurred.";
  let stack: string | undefined;

  if (isRouteErrorResponse(error)) {
    message = error.status === 404 ? "404" : "Error";
    details =
      error.status === 404
        ? "The requested page could not be found."
        : error.statusText || details;
  } else if (import.meta.env.DEV && error && error instanceof Error) {
    details = error.message;
    stack = error.stack;
  }

  return (
    <main className="pt-16 p-4 container mx-auto">
      <h1>{message}</h1>
      <p>{details}</p>
      {stack && (
        <pre className="w-full p-4 overflow-x-auto">
          <code>{stack}</code>
        </pre>
      )}
    </main>
  );
}
