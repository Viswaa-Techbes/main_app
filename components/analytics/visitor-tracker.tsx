"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

const TRACK_ENDPOINT =
  process.env.NEXT_PUBLIC_ANALYTICS_TRACK_URL ||
  "https://api.techbes.co.in/api/v2/analytics/track";

function generateId(prefix: string): string {
  try {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return `${prefix}_${crypto.randomUUID()}`;
    }
  } catch {
    // ignore
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

function getOrCreateStorageId(storage: Storage | undefined, key: string, prefix: string): string {
  if (!storage) return generateId(prefix);
  try {
    const existing = storage.getItem(key);
    if (existing) return existing;
    const created = generateId(prefix);
    storage.setItem(key, created);
    return created;
  } catch {
    return generateId(prefix);
  }
}

export function VisitorTracker() {
  const pathname = usePathname();
  const lastTrackedRef = useRef<{ path: string; ts: number }>({ path: "", ts: 0 });

  useEffect(() => {
    if (typeof window === "undefined" || !pathname) return;

    const now = Date.now();
    // Deduplicate React StrictMode double-invoke for the same path within 1.5s
    if (lastTrackedRef.current.path === pathname && now - lastTrackedRef.current.ts < 1500) {
      return;
    }
    lastTrackedRef.current = { path: pathname, ts: now };

    const sendVisit = () => {
      try {
        const visitorId = getOrCreateStorageId(window.localStorage, "tb_visitor_id", "v");
        const sessionId = getOrCreateStorageId(window.sessionStorage, "tb_session_id", "s");

        const payload = JSON.stringify({
          path: pathname,
          referrer: document.referrer || "",
          sessionId,
          visitorId,
          screenWidth: window.innerWidth || null,
          domain: window.location.hostname || "techbes.co.in",
        });

        const isLocalhost =
          window.location.hostname === "localhost" ||
          window.location.hostname === "127.0.0.1";
        const url = isLocalhost ? "/api/v2/analytics/track" : TRACK_ENDPOINT;

        fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: payload,
          keepalive: true,
          mode: isLocalhost ? "same-origin" : "cors",
        }).catch(() => {
          // Never surface analytics errors to visitors
        });
      } catch {
        // Silent fail
      }
    };

    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(sendVisit, { timeout: 1500 });
      return () => {
        if (typeof window.cancelIdleCallback === "function") {
          window.cancelIdleCallback(id);
        }
      };
    }

    const timer = window.setTimeout(sendVisit, 0);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  return null;
}
