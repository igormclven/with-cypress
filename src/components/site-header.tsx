"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

import type { User } from "@/lib/types";
import { BeaconMark } from "./beacon-mark";
import styles from "./site-header.module.css";

interface SiteHeaderProps {
  user: User | null;
}

const NAV_ITEMS = [
  { href: "/", label: "Inicio" },
  { href: "/tareas", label: "Tareas" },
  { href: "/ajustes", label: "Ajustes" },
  { href: "/about", label: "Acerca de" },
];

function isActivePath(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function initials(name: string): string {
  return name
    .split(" ")
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

export function SiteHeader({ user }: SiteHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/session", { method: "DELETE" });
      router.push("/");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <header className={styles.header}>
      <div className={`container ${styles.inner}`}>
        <Link href="/" className={styles.brand}>
          <BeaconMark size={30} />
          <span>Faro</span>
        </Link>

        <nav aria-label="Navegación principal" className={styles.nav}>
          <ul className={styles.navList}>
            {NAV_ITEMS.map((item) => {
              const active = isActivePath(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={styles.navLink}
                    aria-current={active ? "page" : undefined}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className={styles.auth}>
          {user ? (
            <>
              <span className={styles.user}>
                <span className={styles.avatar} aria-hidden="true">
                  {initials(user.name)}
                </span>
                <span className={styles.userName}>{user.name}</span>
              </span>
              <button
                type="button"
                className="button buttonGhost buttonSmall"
                onClick={handleLogout}
                disabled={loggingOut}
              >
                {loggingOut ? "Saliendo…" : "Cerrar sesión"}
              </button>
            </>
          ) : (
            <Link href="/login" className="button buttonPrimary buttonSmall">
              Iniciar sesión
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
