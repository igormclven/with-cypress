import type { Metadata } from "next";
import type { ReactNode } from "react";

import { PreferencesProvider } from "@/components/preferences-provider";
import { SiteHeader } from "@/components/site-header";
import { getCurrentUser } from "@/lib/auth";
import { THEME_INIT_SCRIPT } from "@/lib/preferences";

import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Faro · Tablero de tareas con Next.js y Cypress",
    template: "%s · Faro",
  },
  description:
    "Ejemplo de Next.js 16 y Cypress 16: un tablero de tareas con pruebas E2E, de componente y de API.",
};

interface RootLayoutProps {
  children: ReactNode;
}

export default async function RootLayout({ children }: RootLayoutProps) {
  const user = await getCurrentUser();

  return (
    <html lang="es" suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <PreferencesProvider>
          <SiteHeader user={user} />
          <main className="container pageContent">{children}</main>
          <footer className="siteFooter">
            <div className="container">
              <span>Faro · ejemplo educativo de Next.js 16 y Cypress 16</span>
              <span>Los datos viven en memoria y se reinician con el servidor.</span>
            </div>
          </footer>
        </PreferencesProvider>
      </body>
    </html>
  );
}
