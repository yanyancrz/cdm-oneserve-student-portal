import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Monitor, Smartphone, Tablet } from "lucide-react";

export default function PromoHome() {
    const navigate = useNavigate();
    const [scrollToInstall, setScrollToInstall] = useState(false);

    const handleGetPWA = () => {
        // Small animation hint, then go to the installation guard page.
        setScrollToInstall(true);
        setTimeout(() => {
            navigate("/pwa-install");
        }, 120);
    };

    return (
        <div className="min-h-dvh bg-[#F7F5EF] text-slate-900">
            {/* ================= NAV ================= */}
            <nav className="sticky top-0 z-40 border-b border-slate-200 bg-white/80 backdrop-blur-md">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        <div className="flex items-center gap-2">
                            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#106A2E]">
                                <svg
                                    width="18"
                                    height="18"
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
                            <span className="font-bold text-xl tracking-tight text-[#106A2E]">
                                CDM OneServe
                            </span>
                        </div>

                        <div className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
                            <a
                                href="#services"
                                className="hover:text-[#106A2E] transition"
                                onClick={() => setScrollToInstall(false)}
                            >
                                Services
                            </a>
                            <a
                                href="#devices"
                                className="hover:text-[#106A2E] transition"
                                onClick={() => setScrollToInstall(false)}
                            >
                                Devices
                            </a>
                        </div>

                        <div className="flex items-center gap-3">
                            <button
                                onClick={handleGetPWA}
                                className="text-sm font-medium text-[#106A2E] hover:text-[#0d5927] transition"
                            >
                                Get PWA
                            </button>
                            <button
                                onClick={() => navigate("/login")}
                                className="rounded-xl bg-[#106A2E] px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-emerald-900/20 hover:bg-[#0d5927] transition active:scale-[0.98]"
                            >
                                Continue on Web
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            {/* ================= HERO ================= */}
            <header className="px-4 pt-20 sm:pt-32 lg:pt-48 pb-16 lg:pb-24">
                <div className="max-w-4xl mx-auto text-center">
                    <span className="inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold tracking-wider text-[#106A2E] uppercase mb-5">
                        Colegio de Montalban
                    </span>

                    <h1 className="text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-slate-900 mb-6 leading-tight">
                        Campus services,<br />
                        <span className="text-[#106A2E]">in your pocket.</span>
                    </h1>

                    <p className="text-lg sm:text-xl text-slate-600 max-w-2xl mx-auto mb-10 leading-relaxed">
                        OneServe is the integrated campus service portal for CDM
                        students. Install it as a PWA for the full experience, or
                        continue on the web from any device.
                    </p>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                        <button
                            onClick={handleGetPWA}
                            className="w-full sm:w-auto flex items-center justify-center gap-3 rounded-xl bg-[#106A2E] px-8 py-4 text-lg font-semibold text-white shadow-xl shadow-emerald-900/25 hover:bg-[#0d5927] transition active:scale-[0.98]"
                        >
                            <svg
                                width="20"
                                height="20"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className="shrink-0"
                            >
                                <path d="M12 2v20M8 10l4 4 4-4" />
                            </svg>
                            Get PWA
                        </button>
                        <button
                            onClick={() => navigate("/login")}
                            className="w-full sm:w-auto flex items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white px-8 py-4 text-lg font-semibold text-slate-700 shadow-sm hover:bg-slate-50 transition active:scale-[0.98]"
                        >
                            <Monitor size={20} className="shrink-0" />
                            Continue on Web
                        </button>
                    </div>

                    {/* Scroll hint toward install section */}
                    {scrollToInstall && (
                        <p className="mt-8 text-xs text-slate-400 uppercase tracking-wider">
                            Heading to installation…
                        </p>
                    )}
                </div>
            </header>

            {/* ================= SERVICES ================= */}
            <section id="services" className="px-4 pb-20 sm:pb-28 lg:pb-36">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-4">
                            Everything a student needs
                        </h2>
                        <p className="text-slate-600 max-w-xl mx-auto">
                            From library access and medical records to announcements
                            and lost & found — all inside OneServe.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-6">
                        {[
                            {
                                title: "Library",
                                desc: "Browse books, reserve, and access passes.",
                                icon: (
                                    <svg
                                        width="22"
                                        height="22"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    >
                                        <path d="M2 12h20M12 2v20M9 5H7a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
                                        <path d="M12 17v-5M9 17v5M15 17v5" />
                                    </svg>
                                ),
                            },
                            {
                                title: "Clinic",
                                desc: "Medical and dental records, vitals, referrals.",
                                icon: (
                                    <svg
                                        width="22"
                                        height="22"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    >
                                        <path d="M12 5v14M5 12h14" />
                                        <circle cx="12" cy="12" r="4" />
                                    </svg>
                                ),
                            },
                            {
                                title: "Lost & Found",
                                desc: "Report, claim, and recover lost items.",
                                icon: (
                                    <svg
                                        width="22"
                                        height="22"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    >
                                        <circle cx="12" cy="12" r="7" />
                                        <polyline points="12 9 12 12 15 15" />
                                    </svg>
                                ),
                            },
                        ].map((service, i) => (
                            <div
                                key={i}
                                className="rounded-2xl border border-slate-200 bg-white p-8 text-center hover:border-[#106A2E]/50 hover:shadow-xl transition"
                            >
                                <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-xl bg-emerald-50">
                                    <span className="text-[#106A2E]">{service.icon}</span>
                                </div>
                                <h3 className="text-xl font-bold text-slate-900 mb-2">{service.title}</h3>
                                <p className="text-sm text-slate-600 leading-6">{service.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ================= DEVICES ================= */}
            <section id="devices" className="px-4 pb-20 sm:pb-28 lg:pb-36 bg-white">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-4">
                            Any device, anywhere
                        </h2>
                        <p className="text-slate-600 max-w-xl mx-auto">
                            OneServe works on your phone, tablet, or desktop —
                            installed as a PWA or straight from the browser.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {[
                            {
                                label: "Mobile",
                                desc: "Install on your phone for the full PWA experience.",
                                icon: <Smartphone size={32} />,
                            },
                            {
                                label: "Tablet",
                                desc: "Open in Safari or Chrome on your iPad or Android tablet.",
                                icon: <Tablet size={32} />,
                            },
                            {
                                label: "Desktop",
                                desc: "Use it right in your browser — no install needed.",
                                icon: <Monitor size={32} />,
                            },
                        ].map((device, i) => (
                            <div
                                key={i}
                                className="rounded-2xl border border-slate-200 p-8 text-center hover:border-[#106A2E]/50 transition"
                            >
                                <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-xl bg-emerald-50">
                                    <span className="text-[#106A2E]">{device.icon}</span>
                                </div>
                                <h3 className="text-xl font-bold text-slate-900 mb-2">{device.label}</h3>
                                <p className="text-sm text-slate-600 leading-6">{device.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ================= FOOTER ================= */}
            <footer className="border-t border-slate-200 bg-slate-50 px-4 py-12">
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
                    <div className="flex items-center gap-2">
                        <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#106A2E]">
                            <svg
                                width="14"
                                height="14"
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
                        <span className="font-bold text-sm tracking-tight text-[#106A2E]">
                            CDM OneServe
                        </span>
                    </div>
                    <p className="text-xs text-slate-500">
                        Colegio de Montalban &middot; CDM OneServe Portal
                    </p>
                    <div className="flex gap-4 text-xs text-slate-500">
                        <a href="#" className="hover:text-[#106A2E]">
                            Privacy
                        </a>
                        <a href="#" className="hover:text-[#106A2E]">
                            Terms
                        </a>
                    </div>
                </div>
            </footer>
        </div>
    );
}
