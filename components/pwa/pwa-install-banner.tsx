"use client";

import { useEffect, useState } from "react";
import { Download, Share, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const DISMISS_KEY = "techbes_pwa_install_dismissed_at";
const DISMISS_COOLDOWN_MS = 7 * 24 * 60 * 60 * 1000;

export function PwaInstallBanner() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [showIosHint, setShowIosHint] = useState(false);
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    // Register service worker for PWA support
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch((err) => {
        console.warn("Service worker registration failed:", err);
      });
    }

    // Do not show inside native Capacitor shell or already-installed standalone PWA
    const isCapacitor = Boolean(
      (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } })
        .Capacitor?.isNativePlatform?.()
    );
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      Boolean((navigator as unknown as { standalone?: boolean }).standalone);

    if (isCapacitor || isStandalone) {
      return;
    }

    try {
      const lastDismissed = localStorage.getItem(DISMISS_KEY);
      if (lastDismissed) {
        const elapsed = Date.now() - Number(lastDismissed);
        if (!Number.isNaN(elapsed) && elapsed < DISMISS_COOLDOWN_MS) {
          return;
        }
      }
    } catch {
      // Ignore storage errors
    }

    setDismissed(false);

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);

    // Detect iOS Safari (where beforeinstallprompt is not fired)
    const ua = navigator.userAgent;
    const isIos = /iPhone|iPad|iPod/i.test(ua);
    const isSafari =
      /Safari/i.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS|Chrome/i.test(ua);

    if (isIos && isSafari) {
      setShowIosHint(true);
    }

    const handleAppInstalled = () => {
      setDeferredPrompt(null);
      setShowIosHint(false);
      setDismissed(true);
    };

    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt
      );
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  const handleDismiss = () => {
    setDismissed(true);
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      // Ignore storage errors
    }
  };

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    try {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === "accepted") {
        setDismissed(true);
      }
    } catch {
      // Ignore prompt errors
    } finally {
      setDeferredPrompt(null);
    }
  };

  if (dismissed || (!deferredPrompt && !showIosHint)) {
    return null;
  }

  return (
    <div className="fixed bottom-4 left-4 right-4 z-40 md:hidden animate-in fade-in slide-in-from-bottom-6 duration-300">
      <div className="bg-white border border-blue-100 rounded-2xl p-3.5 shadow-xl flex items-center gap-3">
        <img
          src="/icons/icon-192x192.png"
          alt="TechBes App"
          className="h-11 w-11 rounded-xl border border-slate-100 shrink-0 object-contain bg-white"
        />
        <div className="flex-1 min-w-0">
          <p className="text-xs font-extrabold text-slate-900 truncate">
            Install TechBes App
          </p>
          {showIosHint && !deferredPrompt ? (
            <p className="text-[11px] text-slate-500 leading-snug mt-0.5 flex items-center gap-1 flex-wrap">
              Tap <Share className="h-3 w-3 text-blue-700 inline" /> then{" "}
              <span className="font-semibold text-slate-700">
                Add to Home Screen
              </span>
            </p>
          ) : (
            <p className="text-[11px] text-slate-500 truncate">
              Quick booking, live quotes & tracking
            </p>
          )}
        </div>
        {deferredPrompt && (
          <Button
            onClick={handleInstallClick}
            size="sm"
            className="bg-blue-700 hover:bg-blue-800 text-white rounded-xl text-xs font-bold h-8 px-3 shrink-0"
          >
            <Download className="h-3.5 w-3.5 mr-1" />
            Install
          </Button>
        )}
        <button
          onClick={handleDismiss}
          aria-label="Dismiss install banner"
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 shrink-0"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
