import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import androidInstall from "../../assets/images/install/android.png";
import safariInstall from "../../assets/images/install/safari.jpg";

import {
    captureInstallPrompt,
    installPWA,
    isPWAInstalled,
} from "../../utils/pwa";
import { ArrowRight, CheckCircle2, Download, Apple } from "lucide-react";

export default function PWAInstall() {
    const navigate = useNavigate();

    const PROMO_HOME = "https://www.cdmconnect.online/";

    const [installed, setInstalled] = useState(false);
    const [showSteps, setShowSteps] = useState(false);
    const [installing, setInstalling] = useState(false);
    const [zoomed, setZoomed] = useState(null);
    const [showInstallModal, setShowInstallModal] = useState(false);

    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;

    useEffect(() => {
        const unsubscribe = captureInstallPrompt();

        const check = () => {
            setInstalled(isPWAInstalled());
        };

        check();

        const mediaQuery = window.matchMedia("(display-mode: standalone)");
        mediaQuery.addEventListener("change", check);
        window.addEventListener("appinstalled", check);

        const onKeyDown = (e) => {
            if (e.key === "Escape") {
                setZoomed(null);
                setShowInstallModal(false);
            }
        };
        window.addEventListener("keydown", onKeyDown);

        return () => {
            mediaQuery.removeEventListener("change", check);
            window.removeEventListener("appinstalled", check);
            window.removeEventListener("keydown", onKeyDown);
            unsubscribe();
        };
    }, []);

    const handleInstall = async () => {
        setInstalling(true);

        // Trigger the PWA install prompt (Chrome/Edge)
        await installPWA();

        // Keep the loading spin for 10 seconds, then show the success modal.
        await new Promise((resolve) => setTimeout(resolve, 10000));

        setShowInstallModal(true);
    };

    const closeInstallModal = () => {
        setShowInstallModal(false);
        window.location.href = PROMO_HOME;
    };

    return (
        <div className="min-h-dvh bg-[radial-gradient(ellipse_at_top_left,_#e5f2e7_0%,_#f7f5ef_48%,_#f7f5ef_100%)] lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:items-center lg:gap-12 lg:px-12 lg:py-12 xl:px-20">
            {/* Header */}
            <div className="px-4 py-6 sm:px-6 sm:py-10 lg:px-0 lg:py-0">
                <div className="mx-auto max-w-2xl lg:max-w-xl">
                    <a
                        href={PROMO_HOME}
                        target="_blank"
                        rel="noopener"
                        className="mb-8 inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#106A2E] shadow-sm transition hover:border-emerald-300 hover:bg-emerald-50 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#106A2E] focus-visible:ring-offset-2 sm:mb-12"
                    >
                        <svg
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="shrink-0"
                        >
                            <path d="M19 12H5M12 19l-7-7 7-7" />
                        </svg>
                        Back to homepage
                    </a>

                    <div className="flex flex-col items-center justify-center gap-5 text-center lg:items-start lg:text-left">
                        <div className="flex h-20 w-20 items-center justify-center rounded-[1.6rem] bg-gradient-to-br from-[#16813d] via-[#106A2E] to-[#0E3B22] shadow-xl shadow-emerald-900/20 ring-1 ring-white/70">
                            <svg
                                width="34"
                                height="34"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="white"
                                strokeWidth="2.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                                <path d="M6 12v5c3 3 9 3 12 0v-5" />
                            </svg>
                        </div>

                        <span className="rounded-full border border-emerald-200 bg-white/80 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[#106A2E] shadow-sm">
                            Quick setup
                        </span>
                        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl lg:leading-[1.1]">
                            Install CDM OneServe
                        </h1>
                        <p className="mx-auto max-w-md text-lg leading-relaxed text-slate-600 lg:mx-0">
                            Add CDM OneServe to your home screen so it opens like a
                            real app — no app store needed.
                        </p>
                    </div>
                </div>
            </div>

            {/* Install card */}
            <div className="px-4 pb-16 sm:px-6 sm:pb-24 lg:px-0 lg:py-0">
                <div className="mx-auto max-w-xl lg:max-w-none">
                    <div
                        className={`relative z-10 rounded-3xl border border-white bg-white/95 p-6 text-center shadow-[0_24px_70px_-30px_rgba(16,106,46,0.28)] ring-1 ring-slate-200/80 backdrop-blur transition-[max-width] duration-300 sm:p-10 ${
                            showSteps ? "max-w-2xl" : "max-w-md"
                        }`}
                    >

                        <div className="mb-7 flex items-center justify-between border-b border-slate-100 pb-5 text-left">
                            <div>
                                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#106A2E]">Get started</p>
                                <p className="mt-1 text-sm text-slate-500">Install on your device</p>
                            </div>
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-[#106A2E] ring-1 ring-emerald-100">
                                <Download size={18} />
                            </div>
                        </div>

                        {/* Already installed badge */}
                        {installed === true && (
                            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800 mb-6">
                                <CheckCircle2 size={14} className="text-emerald-600" />
                                Already installed
                            </div>
                        )}

                        {/* Install button — Android / Chrome / Edge (shows immediately) */}
                        {isIOS && installed !== true ? (
                            // iOS Safari: no programmatic prompt, show instructions instead.
                            <div className="space-y-4">
                                <p className="text-sm font-medium text-slate-800">
                                    iPhone / iPad
                                </p>
                                <div className="flex flex-col items-center gap-3">
                                    <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-sm">
                                        <Apple size={20} />
                                    </div>
                                    <p className="text-xs text-slate-500 leading-5 max-w-xs">
                                        Tap <span className="font-medium">Share</span>, then{" "}
                                        <span className="font-medium">Add to Home Screen</span>.
                                    </p>
                                </div>
                                <p className="mt-4 text-xs text-slate-400">
                                    Once added, open CDM OneServe from your Home Screen.
                                </p>
                            </div>
                        ) : !installed ? (
                            <>
                                <button
                                    onClick={handleInstall}
                                    disabled={installing}
                                    className={`w-full inline-flex items-center justify-center gap-3 rounded-xl px-6 py-4 text-lg font-semibold shadow-xl transition ${
                                        installing
                                            ? "bg-slate-200 text-slate-400 cursor-not-allowed"
                                            : "bg-[#106A2E] text-white shadow-emerald-900/25 hover:bg-[#0d5927] active:scale-[0.98]"
                                    }`}
                                >
                                    {installing ? (
                                        <>
                                            <svg
                                                width="20"
                                                height="20"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="2"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                className="animate-spin shrink-0"
                                            >
                                                <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                                            </svg>
                                            Installing…
                                        </>
                                    ) : (
                                        <>
                                            <Download size={20} />
                                            Install PWA
                                        </>
                                    )}
                                </button>
                            </>
                        ) : null}

                        {/* How to Install button — opens the image gallery below */}
                        <button
                            type="button"
                            onClick={() => setShowSteps((v) => !v)}
                            aria-expanded={showSteps}
                            className={`mt-8 w-full inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-semibold transition ${
                                showSteps
                                    ? "bg-emerald-50 text-[#106A2E] border border-emerald-200"
                                    : "bg-[#106A2E] text-white shadow-lg shadow-emerald-900/20 hover:bg-[#0d5927]"
                            }`}
                        >
                            {showSteps ? "Hide steps" : "How to Install"}
                            <svg
                                width="16"
                                height="16"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className={`transition-transform ${showSteps ? "rotate-180" : ""}`}
                            >
                                <path d="m6 9 6 6 6-6" />
                            </svg>
                        </button>

                        {/* Image-based step gallery (matches PWAInstallGuard design) */}
                        {showSteps && (
                            <div className="mt-5 grid grid-cols-1 gap-4 text-left sm:grid-cols-2">
                                <InstallStep
                                    image={androidInstall}
                                    platform="Android"
                                    hint="Chrome: tap the menu, then Install app"
                                    orientation="portrait"
                                    onZoom={setZoomed}
                                />
                                <InstallStep
                                    image={safariInstall}
                                    platform="iPhone / iPad"
                                    hint="Safari: tap Share, then Add to Home Screen"
                                    orientation="portrait"
                                    onZoom={setZoomed}
                                />
                            </div>
                        )}

                        {/* Help text */}
                        <p className="mt-4 text-xs leading-5 text-slate-400">
                            Once installed, open CDM OneServe
                            from the Home Screen.
                        </p>

                        {installed === true && (
                            <div className="mt-8">
                                <button
                                    onClick={() => navigate("/login", { replace: true })}
                                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold border border-slate-200 bg-white text-slate-700 shadow-sm hover:bg-slate-50 transition"
                                >
                                    <ArrowRight size={18} />
                                    Open CDM OneServe
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Custom Install Success Modal */}
            {showInstallModal && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-label="Installation complete"
                    onClick={() => closeInstallModal()}
                    className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/60 p-4"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-2xl p-8 text-center"
                    >
                        <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-emerald-100 mb-6 mx-auto">
                            <CheckCircle2 size={34} className="text-emerald-600" />
                        </div>

                        <h2 className="text-2xl font-bold text-slate-900 mb-3">
                            CDM OneServe Installed!
                        </h2>
                        <p className="text-slate-600 text-sm leading-relaxed mb-8">
                            Check your Device Home — the CDM OneServe app is now on your
                            home screen.
                        </p>

                        <button
                            onClick={closeInstallModal}
                            className="w-full inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3 text-lg font-semibold bg-[#106A2E] text-white shadow-lg shadow-emerald-900/20 hover:bg-[#0d5927] transition active:scale-[0.98]"
                        >
                            Go to Homepage
                            <ArrowRight size={20} />
                        </button>
                    </div>
                </div>
            )}

            {/* Enlarged screenshot (zoom) */}
            {zoomed && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-label={`Install guide for ${zoomed.platform}`}
                    onClick={() => setZoomed(null)}
                    className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/85 p-4"
                >
                    <button
                        type="button"
                        onClick={() => setZoomed(null)}
                        aria-label="Close"
                        className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
                    >
                        <svg
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <path d="M18 6 6 18M6 6l12 12" />
                        </svg>
                    </button>

                    <img
                        src={zoomed.image}
                        alt={`How to install CDM OneServe on ${zoomed.platform}`}
                        onClick={(e) => e.stopPropagation()}
                        className="max-h-[85vh] max-w-full rounded-xl bg-white object-contain"
                    />

                    <p className="mt-3 text-sm font-medium text-white">
                        {zoomed.platform}
                    </p>
                </div>
            )}
        </div>
    );
}

function InstallStep({ image, platform, hint, orientation = "landscape", onZoom }) {
    const isPortrait = orientation === "portrait";

    return (
        <div
            className={`rounded-2xl border border-slate-200 bg-slate-50 p-3 ${isPortrait ? "" : "sm:col-span-2"}`}
        >
            <button
                type="button"
                onClick={() => onZoom?.({ image, platform })}
                aria-label={`Enlarge the ${platform} install guide`}
                className="relative block w-full overflow-hidden rounded-xl bg-white"
            >
                <img
                    src={image}
                    alt={`How to install CDM OneServe on ${platform}`}
                    loading="lazy"
                    className={`block h-auto object-contain ${isPortrait ? "mx-auto max-h-[28rem] w-auto max-w-full" : "max-h-[22rem] w-full"}`}
                />

                <span className="pointer-events-none absolute bottom-2 right-2 rounded-full bg-black/60 px-2.5 py-1 text-[10px] font-medium text-white">
                    Tap to enlarge
                </span>
            </button>

            <p className="mt-2.5 text-sm font-semibold text-slate-800">{platform}</p>
            <p className="mt-0.5 text-xs leading-4 text-slate-500">{hint}</p>
        </div>
    );
}
