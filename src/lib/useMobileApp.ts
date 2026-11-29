"use client";

import { useCallback, useEffect, useState } from "react";

import { detectMobilePlatform, type MobilePlatform } from "@/lib/mobileState";

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export interface MobileAppStatus {
  platform: MobilePlatform;
  isInstalled: boolean;
  canNativeInstall: boolean;
  swActive: boolean;
  promptInstall: () => Promise<"accepted" | "dismissed" | "manual">;
}

export function useMobileApp(): MobileAppStatus {
  const [platform, setPlatform] = useState<MobilePlatform>("desktop");
  const [isInstalled, setIsInstalled] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [swActive, setSwActive] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mql = window.matchMedia ? window.matchMedia("(display-mode: standalone)") : null;
    const nav = window.navigator as Navigator & { standalone?: boolean };
    const updateInfo = () => {
      const standalone = Boolean(mql?.matches || nav.standalone);
      const info = detectMobilePlatform(nav.userAgent, standalone);
      setPlatform(info.platform);
      setIsInstalled(info.standalone);
    };
    updateInfo();

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .getRegistration()
        .then((reg) => {
          if (reg) setSwActive(true);
        })
        .catch(() => {});
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);
    mql?.addEventListener?.("change", updateInfo);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
      mql?.removeEventListener?.("change", updateInfo);
    };
  }, []);

  const promptInstall = useCallback(async (): Promise<"accepted" | "dismissed" | "manual"> => {
    if (!deferredPrompt) return "manual";
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice.outcome === "accepted") {
      setIsInstalled(true);
      setDeferredPrompt(null);
    }
    return choice.outcome;
  }, [deferredPrompt]);

  return {
    platform,
    isInstalled,
    canNativeInstall: Boolean(deferredPrompt),
    swActive,
    promptInstall,
  };
}
