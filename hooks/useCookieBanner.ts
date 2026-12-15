"use client";

import { useState, useSyncExternalStore } from "react";

const subscribeNoop = () => () => {};

function getCookieBannerSnapshot() {
  try {
    return !localStorage.getItem("p11ck");
  } catch {
    return true;
  }
}

export function useCookieBanner() {
  const needsConsent = useSyncExternalStore(
    subscribeNoop,
    getCookieBannerSnapshot,
    () => false
  );
  const [dismissed, setDismissed] = useState(false);

  const acceptCookies = () => {
    setDismissed(true);
    try {
      localStorage.setItem("p11ck", "1");
    } catch {
      // Ignore storage errors in private mode.
    }
  };

  return {
    showCookie: needsConsent && !dismissed,
    acceptCookies,
  };
}
