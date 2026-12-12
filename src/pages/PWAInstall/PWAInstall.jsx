import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    captureInstallPrompt,
    hasInstallPrompt,
    installPWA,
    isPWAInstalled,
} from "../../utils/pwa";
import { ArrowRight, CheckCircle2, Phone, Share2, Apple } from "lucide-react";

export default function PWAInstall() {
    const navigate = useNavigate();

    const [installed, setInstalled] = useState(null);
    const [checking, setChecking] = useState(true);
    const [showSteps, setShowSteps] = useState(false);
    const [installing, setInstalling] = useState(false);
    const [promptResult, setPromptResult] = useState(null); // 'accepted' | 'dismissed' | null

    const canPrompt = hasInstallPrompt();

    useEffect(() => {
        // Capture the beforeinstallprompt event so we can trigger the install ourselves.
        const unsubscribe = captureInstallPrompt();

        const check = () => {
            setInstalled(isPWAInstalled());
            setChecking(false);
        };

        check();

        const mediaQuery = window.matchMedia("(display-mode: standalone)");
        mediaQuery.addEventListener("change", check);
        window.addEventListener("appinstalled", check);

        return () => {
            mediaQuery.removeEventListener("change", check);
            window.removeEventListener("appinstalled", check);
            unsubscribe();
        };
    }, []);

    const handleInstall = async () => {
        setInstalling(true);

        const outcome = await installPWA();

        if (outcome === "accepted") {
            setPromptResult("accepted");
            // Give the install flow a moment, then send the user to login.
            setTimeout(() => {
                navigate("/login");
            }, 1500);
        } else {
            setPromptResult(outcome || null);
            setInstalling(false);
        }
    };

    // Already installed — send them straight to the app.
    useEffect(() => {
        if (installed === true) {
            const timer = setTimeout(() => {
                navigate("/login", { replace: true });
            }, 800);
            return () => clearTimeout(timer);
        }
    }, [installed, navigate]);

    if (checking) {
        return (
            <div className="min-h-dvh bg-[#F7F5EF] flex items-center justify-center">
                <div className="text-center">
                    <div className="mx-auto mb-3 h-8 w-8 rounded-full border-4 border-slate-200 border-t-[#106A2E] animate-spin" />
                    <p className="text-sm text-slate-500">Preparing installation…</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-dvh bg-[#F7F5EF]">
            {/* Header */}
            <div className="px-4 py-6 sm:px-6 sm:py-10 lg:px-8 lg:py-16">
                <div className="max-w-2xl mx-auto">
                    <button
                        onClick={() => navigate("/")}
                        className="inline-flex items-center gap-2 text-sm font-medium text-[#106A2E] hover:text-[#0d5927] transition mb-8 sm:mb-12"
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
                    </button>

                    <div className="flex flex-col items-center justify-center text-center gap-5">
                        <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-[#106A2E] to-[#0E3B22] shadow-lg shadow-emerald-900/20">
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

                        <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
                            Install CDM OneServe
                        </h1>
                        <p className="text-lg text-slate-600 max-w-md mx-auto leading-relaxed">
                            Add CDM OneServe to your home screen so it opens like a
                            real app — no app store needed.
                        </p>
                    </div>
                </div>
            </div>

            {/* Install card */}
            <div className="px-4 pb-16 sm:px-6 sm:pb-24 lg:px-8 lg:pb-32">
                <div className="max-w-xl mx-auto">
                    <div className="relative z-10 rounded-3xl border border-slate-200 bg-white p-8 sm:p-12 text-center shadow-xl shadow-emerald-50/50">

                        {/* Already installed badge */}
                        {installed === true && (
                            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800 mb-6">
                                <CheckCircle2 size={14} className="text-emerald-600" />
                                Already installed
                            </div>
                        )}

                        {/* Install button — Android / Chrome / Edge (placed at the top) */}
                        {!canPrompt && installed !== true ? (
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
                        ) : (
                            // Chrome / Edge: offer the one-tap install button first.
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
                                            <Phone size={20} />
                                            Install PWA
                                        </>
                                    )}
                                </button>

                                {promptResult === "dismissed" && (
                                    <p className="mt-4 text-xs text-slate-500">
                                        Install was dismissed. You can try again, or use
                                        the browser version instead.
                                    </p>
                                )}
                            </>
                        )}

                        {/* Try these steps section (below the Install button) */}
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
                            {showSteps ? "Hide steps" : "Not installed yet? Try these steps"}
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

                        {showSteps && (
                            <div
                                className="mt-6 grid gap-4 text-left sm:grid-cols-2"
                                role="region"
                                aria-label="Install steps"
                            >
                                <InstallStep
                                    platform="Android (Chrome / Edge)"
                                    hint="Open the site in Chrome, tap the menu (⋮), then tap Install app."
                                    icon={<Phone size={18} />}
                                />
                                <InstallStep
                                    platform="iPhone / iPad (Safari)"
                                    hint="Tap Share (□↑), then Add to Home Screen."
                                    icon={<Share2 size={18} />}
                                />
                            </div>
                        )}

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
        </div>
    );
}

function InstallStep({ platform, hint, icon }) {
    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex items-start gap-3">
                <div className="flex shrink-0 h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-[#106A2E]">
                    {icon}
                </div>
                <div>
                    <p className="text-sm font-semibold text-slate-800">{platform}</p>
                    <p className="mt-1 text-xs leading-5 text-slate-500">{hint}</p>
                </div>
            </div>
        </div>
    );
}
