export function isPWAInstalled() {
    // Android / Chrome / Edge / other browsers
    if (window.matchMedia("(display-mode: standalone)").matches) {
        return true;
    }

    // iOS Safari
    if (window.navigator.standalone === true) {
        return true;
    }

    // Some browsers/environments
    if (document.referrer.startsWith("android-app://")) {
        return true;
    }

    return false;
}

/**
 * Captures the deferred `beforeinstallprompt` event so the app can offer
 * an explicit "Install PWA" button. Call `captureInstallPrompt()` once at
 * the top level of the install page, then `installPWA()` when the user taps
 * the Install button.
 *
 * iOS Safari does not fire `beforeinstallprompt`; on iPhone/iPad the user
 * must use Share → Add to Home Screen instead. The install page handles that
 * with instructions rather than a button.
 */
let deferredPrompt = null;

export function captureInstallPrompt() {
    if (typeof window === "undefined") return;

    const onBeforeInstallPrompt = (e) => {
        // Chrome/Edge: prevent the mini-infobubble so we control the prompt.
        e.preventDefault();
        deferredPrompt = e;
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstallPrompt);

    return () => {
        window.removeEventListener("beforeinstallprompt", onBeforeInstallPrompt);
    };
}

/**
 * Triggers the PWA install prompt. Resolves with the user's choice
 * ("accepted" | "dismissed") or null when the platform can't prompt
 * programmatically (e.g. iOS Safari).
 */
export async function installPWA() {
    if (!deferredPrompt) {
        return null;
    }

    try {
        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        deferredPrompt = null;
        return outcome;
    } catch {
        deferredPrompt = null;
        return null;
    }
}

export function hasInstallPrompt() {
    return deferredPrompt !== null;
}
