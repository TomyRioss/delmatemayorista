"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const KEY = "dm_vid";

function visitorId(): string {
  let id = localStorage.getItem(KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(KEY, id);
  }
  return id;
}

// Registra una visita por cada pagina vista (incluye navegacion interna).
export function VisitTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname.startsWith("/admin")) return;
    try {
      fetch("/api/visit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vid: visitorId(), path: pathname }),
        keepalive: true,
      }).catch(() => {});
    } catch {
      // sin localStorage (modo privado estricto): no se registra
    }
  }, [pathname]);

  return null;
}
