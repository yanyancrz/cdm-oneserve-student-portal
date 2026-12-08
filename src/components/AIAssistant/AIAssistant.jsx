import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { MapPin, SendHorizontal, ThumbsDown, ThumbsUp, X } from "lucide-react";
import "@google/model-viewer";
import { ASSISTANT_SUGGESTIONS, answerAssistant, isLocationQuestion } from "./assistantBrain";
import { API_URL } from "../../config/api";

const SERVY_MODEL = "/krea-c9a8d63e-4657-4084-9516-62adce2235d7.glb";

function ServyWaveHand() {
    return (
        <svg viewBox="0 0 32 36" className="servy-wave-hand" aria-hidden="true">
            <path
                d="M9.5 17V5.8a1.6 1.6 0 0 1 3.2 0V13 4.8a1.6 1.6 0 0 1 3.2 0V13 6.2a1.6 1.6 0 0 1 3.2 0v8.1V8.4a1.6 1.6 0 0 1 3.2 0v9.2l1.5 2a4.5 4.5 0 0 1 .9 2.7v2.1a7 7 0 0 1-7 7h-3.1a6.6 6.6 0 0 1-5.8-3.5l-4-7.2a1.7 1.7 0 0 1 2.9-1.8L9.5 23V17Z"
                fill="#F4C9A8"
                stroke="#80583F"
                strokeWidth="1.35"
                strokeLinejoin="round"
            />
        </svg>
    );
}

let nextId = 1;

// ---- answer rendering ----
//
// Bot answers (the on-device brain and the AI alike) are plain text that may
// carry a little markdown. This turns it into paragraphs, lists and bold - and
// never touches innerHTML, so nothing an answer contains can inject markup.

/** **bold** only; everything else stays literal text. */
function renderInline(text) {
    return text.split(/(\*\*[^*]+\*\*)/g).map((part, index) =>
        part.length > 4 && part.startsWith("**") && part.endsWith("**") ? (
            <strong key={index} className="font-semibold text-slate-900">
                {part.slice(2, -2)}
            </strong>
        ) : (
            part
        )
    );
}

/** Lines -> paragraphs, headings and consecutive-line lists. */
function parseBlocks(text) {
    const blocks = [];
    let list = null;

    const flush = () => {
        if (list) blocks.push(list);
        list = null;
    };

    for (const rawLine of String(text || "").split("\n")) {
        const line = rawLine.trim();

        if (!line) {
            flush();
            continue;
        }

        const bullet = line.match(/^[-*•]\s+(.*)$/);
        const numbered = line.match(/^\d+[.)]\s+(.*)$/);
        const heading = line.match(/^#{1,6}\s+(.*)$/);

        if (bullet || numbered) {
            const ordered = Boolean(numbered);

            if (!list || list.ordered !== ordered) {
                flush();
                list = { type: "list", ordered, items: [] };
            }

            list.items.push((numbered || bullet)[1]);
            continue;
        }

        flush();
        blocks.push(
            heading
                ? { type: "heading", text: heading[1] }
                : { type: "p", text: line }
        );
    }

    flush();
    return blocks;
}

function RichText({ text }) {
    return (
        <div className="space-y-1.5">
            {parseBlocks(text).map((block, index) => {
                if (block.type === "list") {
                    const Tag = block.ordered ? "ol" : "ul";

                    return (
                        <Tag
                            key={index}
                            className={`space-y-1 pl-5 marker:text-slate-400 ${
                                block.ordered ? "list-decimal" : "list-disc"
                            }`}
                        >
                            {block.items.map((item, itemIndex) => (
                                <li key={itemIndex}>{renderInline(item)}</li>
                            ))}
                        </Tag>
                    );
                }

                if (block.type === "heading") {
                    return (
                        <p key={index} className="font-semibold text-slate-900">
                            {renderInline(block.text)}
                        </p>
                    );
                }

                return <p key={index}>{renderInline(block.text)}</p>;
            })}
        </div>
    );
}

/** One campus office: name, where it is, and what it is next to. */
function OfficeCard({ office }) {
    return (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <div className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#106A2E]/10 text-[#106A2E]">
                    <MapPin size={16} aria-hidden="true" />
                </span>

                <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900">{office.name}</p>

                    <p className="mt-0.5 text-[13px] font-medium text-[#106A2E]">
                        {office.where}
                    </p>

                    {office.near?.length > 0 && (
                        <ul className="mt-1.5 space-y-0.5 text-[13px] leading-5 text-slate-600">
                            {office.near.map((item) => (
                                <li key={item}>{item}</li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </div>
    );
}

const greeting = () => ({
    id: nextId++,
    from: "bot",
    text: "Hi! I'm your OneServe Assistant. Ask me about books, counseling, lost items, or where a campus office is.",
    links: [],
    source: "local",
});

/**
 * Asks the campus AI first; anything but a real answer (no key, quota,
 * timeout, offline) falls back to the on-device brain silently, so the
 * assistant never goes dead.
 */
async function askRemote(text, signal) {
    const token =
        localStorage.getItem("token") || localStorage.getItem("authToken");
    if (!token) throw new Error("no token");

    const response = await fetch(`${API_URL}/api/assistant/ask`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ question: text }),
        signal,
    });

    const body = await response.json().catch(() => null);
    if (!response.ok || !body?.success || !body?.text) throw new Error("fallback");
    return body;
}

/**
 * OneServe Assistant: floating button + chat sheet on the dashboard.
 *
 * Answers come from ./assistantBrain (on-device, no API key). This file only
 * renders messages, suggestion chips and deep-link buttons - it never decides
 * what anything means, so swapping the brain for an LLM endpoint later means
 * changing one import, not this UI.
 */
export default function AIAssistant() {
    const navigate = useNavigate();

    const [open, setOpen] = useState(false);
    const [messages, setMessages] = useState([greeting()]);
    const [started, setStarted] = useState(false);
    const [input, setInput] = useState("");
    const [typing, setTyping] = useState(false);
    const [votes, setVotes] = useState({});

    const listRef = useRef(null);
    const abortRef = useRef(null);

    useEffect(() => {
        listRef.current?.scrollTo({
            top: listRef.current.scrollHeight,
            behavior: "smooth",
        });
    }, [messages, typing, open]);

    useEffect(
        () => () => {
            if (abortRef.current) abortRef.current.abort();
        },
        []
    );

    const send = async (raw) => {
        const text = (raw ?? "").trim();
        if (!text || typing) return;

        setStarted(true);
        setMessages((prev) => [...prev, { id: nextId++, from: "user", text }]);
        setInput("");
        setTyping(true);

        // Deep links always come from the local intent map: deterministic,
        // and the model is never trusted with routes.
        const local = answerAssistant(text);

        // For location/campus office queries we always use the on-device brain,
        // because it has the curated location data that the remote AI lacks.
        // The brain decides what counts as one, so a question that merely
        // mentions "library" (borrowing, due dates) is no longer forced local.
        const isLocationQuery = isLocationQuestion(text);

        if (isLocationQuery) {
            setMessages((prev) => [
                ...prev,
                { id: nextId++, from: "bot", ...local, source: "local" },
            ]);
            setTyping(false);
            return;
        }

        try {
            abortRef.current?.abort();
            const controller = new AbortController();
            abortRef.current = controller;

            const timer = setTimeout(() => controller.abort(), 25000);

            try {
                const remote = await askRemote(text, controller.signal);
                setMessages((prev) => [
                    ...prev,
                    {
                        id: nextId++,
                        from: "bot",
                        text: remote.text,
                        links: local.links,
                        source: "ai",
                        usageId: remote.usageId ?? null,
                    },
                ]);
            } finally {
                clearTimeout(timer);
            }
        } catch {
            setMessages((prev) => [
                ...prev,
                { id: nextId++, from: "bot", ...local, source: "local" },
            ]);
        } finally {
            setTyping(false);
        }
    };

    const vote = async (message, helpful) => {
        if (!message.usageId || votes[message.id]) return;

        setVotes((prev) => ({ ...prev, [message.id]: helpful ? "up" : "down" }));

        try {
            const token =
                localStorage.getItem("token") || localStorage.getItem("authToken");

            await fetch(`${API_URL}/api/assistant/feedback`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json",
                    ...(token ? { Authorization: `Bearer ${token}` } : {}),
                },
                body: JSON.stringify({ usageId: message.usageId, helpful }),
            });
        } catch {
            // A lost vote is expendable; the answer already landed.
        }
    };

    // Quick-reply chips only stay on the newest message.
    const lastMessageId = messages[messages.length - 1]?.id;

    return (
        <>
            {/* Floating entry point. Above the bottom nav, below modals. */}
            {!open && (
                <button
                    type="button"
                    onClick={() => setOpen(true)}
                    aria-label="Open OneServe Assistant"
                    className="fixed bottom-24 right-4 z-40 flex h-24 w-24 items-center justify-center rounded-full bg-transparent text-white transition active:scale-95"
                >
                    <model-viewer
                        className="servy-model"
                        src={SERVY_MODEL}
                        alt=""
                        aria-hidden="true"
                        auto-rotate
                        rotation-per-second="18deg"
                        camera-orbit="0deg 75deg 110%"
                        interaction-prompt="none"
                        shadow-intensity="0.6"
                        style={{ width: 96, height: 96 }}
                    />
                    <span className="servy-wave-badge"><ServyWaveHand /></span>
                </button>
            )}

            {open && (
                <div
                    role="dialog"
                    aria-label="OneServe Assistant chat"
                    className="fixed inset-x-4 bottom-24 top-24 z-40 mx-auto flex w-auto max-w-md flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl"
                >
                    {/* Header */}
                    <div className="flex items-center gap-3 bg-gradient-to-br from-[#106A2E] to-[#0E3B22] px-4 py-3.5 text-white">
                        <span className="relative flex h-24 w-24 shrink-0 items-center justify-center overflow-visible">
                            <model-viewer
                                className="servy-model"
                                src={SERVY_MODEL}
                                alt="Servy, the OneServe AI Assistant"
                                auto-rotate
                                rotation-per-second="18deg"
                                camera-orbit="0deg 75deg 110%"
                                interaction-prompt="none"
                                shadow-intensity="0.6"
                                style={{ width: 96, height: 96 }}
                            />
                            <span className="servy-wave-badge"><ServyWaveHand /></span>
                        </span>
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold">
                                Servy
                            </p>
                            <p className="truncate text-[11px] text-white/70">
                                OneServe AI Assistant
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={() => setOpen(false)}
                            aria-label="Close assistant"
                            className="rounded-lg p-1.5 text-white/80 transition hover:bg-white/10"
                        >
                            <X size={18} />
                        </button>
                    </div>

                    {/* Messages */}
                    <div
                        ref={listRef}
                        role="log"
                        aria-live="polite"
                        className="min-h-0 flex-1 space-y-3 overflow-y-auto bg-[#F7F5EF] p-4"
                    >
                        {messages.map((message) => (
                            <div
                                key={message.id}
                                className={`flex ${message.from === "user" ? "justify-end" : "justify-start"}`}
                            >
                                <div
                                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-6 ${
                                        message.offices?.length > 0 ? "w-[85%]" : ""
                                    } ${
                                        message.from === "user"
                                            ? "bg-[#106A2E] text-white"
                                            : "border border-slate-200 bg-white text-slate-700 shadow-sm"
                                    }`}
                                >
                                    {message.from === "user" ? (
                                        <p className="whitespace-pre-line">{message.text}</p>
                                    ) : message.offices?.length > 0 ? (
                                        <div className="space-y-2">
                                            {message.lead && <p>{message.lead}</p>}

                                            {message.offices.map((office) => (
                                                <OfficeCard key={office.name} office={office} />
                                            ))}
                                        </div>
                                    ) : (
                                        <RichText text={message.text} />
                                    )}

                                    {message.from === "bot" && message.source === "ai" && (
                                        <div className="mt-2 flex items-center gap-1.5">
                                            <span className="mr-1 text-[11px] text-slate-400">
                                                AI answer · helpful?
                                            </span>
                                            <button
                                                type="button"
                                                disabled={!!votes[message.id]}
                                                onClick={() => vote(message, true)}
                                                aria-label="Mark answer helpful"
                                                className={`rounded-full p-1.5 transition disabled:opacity-40 ${
                                                    votes[message.id] === "up"
                                                        ? "bg-[#106A2E]/15 text-[#106A2E]"
                                                        : "text-slate-400 hover:bg-slate-100"
                                                }`}
                                            >
                                                <ThumbsUp size={13} aria-hidden="true" />
                                            </button>
                                            <button
                                                type="button"
                                                disabled={!!votes[message.id]}
                                                onClick={() => vote(message, false)}
                                                aria-label="Mark answer not helpful"
                                                className={`rounded-full p-1.5 transition disabled:opacity-40 ${
                                                    votes[message.id] === "down"
                                                        ? "bg-red-50 text-red-500"
                                                        : "text-slate-400 hover:bg-slate-100"
                                                }`}
                                            >
                                                <ThumbsDown size={13} aria-hidden="true" />
                                            </button>
                                        </div>
                                    )}

                                    {message.links?.length > 0 && (
                                        <div className="mt-2 flex flex-wrap gap-1.5">
                                            {message.links.map((link) => (
                                                <button
                                                    key={link.to + link.label}
                                                    type="button"
                                                    onClick={() => {
                                                        setOpen(false);
                                                        navigate(link.to);
                                                    }}
                                                    className="rounded-full bg-[#106A2E]/10 px-3 py-1.5 text-xs font-semibold text-[#106A2E] transition hover:bg-[#106A2E]/20"
                                                >
                                                    {link.label} →
                                                </button>
                                            ))}
                                        </div>
                                    )}

                                    {message.suggestions?.length > 0 &&
                                        message.id === lastMessageId &&
                                        !typing && (
                                            <div className="mt-2.5 flex flex-wrap gap-1.5">
                                                {message.suggestions.map((item) => (
                                                    <button
                                                        key={item.label}
                                                        type="button"
                                                        onClick={() => send(item.ask)}
                                                        className="rounded-full border border-[#106A2E]/25 bg-[#106A2E]/5 px-3 py-1.5 text-xs font-semibold text-[#106A2E] transition hover:bg-[#106A2E]/10"
                                                    >
                                                        {item.label}
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                </div>
                            </div>
                        ))}

                        {typing && (
                            <div className="flex justify-start">
                                <div
                                    role="status"
                                    aria-label="Assistant is typing"
                                    className="flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm"
                                >
                                    {[0, 1, 2].map((dot) => (
                                        <span
                                            key={dot}
                                            className="h-1.5 w-1.5 animate-pulse rounded-full bg-slate-400"
                                            style={{ animationDelay: `${dot * 150}ms` }}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Suggestions until the first question */}
                    {!started && (
                        <div className="flex gap-1.5 overflow-x-auto border-t border-slate-100 bg-white px-3 py-2.5">
                            {ASSISTANT_SUGGESTIONS.map((item) => (
                                <button
                                    key={item.label}
                                    type="button"
                                    onClick={() => send(item.ask)}
                                    className="shrink-0 rounded-full border border-[#106A2E]/25 bg-[#106A2E]/5 px-3 py-1.5 text-xs font-semibold text-[#106A2E] transition hover:bg-[#106A2E]/10"
                                >
                                    {item.label}
                                </button>
                            ))}
                        </div>
                    )}

                    {/* Input */}
                    <form
                        onSubmit={(event) => {
                            event.preventDefault();
                            send(input);
                        }}
                        className="flex items-center gap-2 border-t border-slate-100 bg-white p-3"
                    >
                        <label htmlFor="ai-assistant-input" className="sr-only">
                            Ask the assistant
                        </label>
                        <input
                            id="ai-assistant-input"
                            type="text"
                            value={input}
                            onChange={(event) => setInput(event.target.value)}
                            placeholder="Ask about books, lost items, locations..."
                            maxLength={300}
                            autoComplete="off"
                            className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-[#106A2E] focus:bg-white"
                        />
                        <button
                            type="submit"
                            disabled={!input.trim() || typing}
                            aria-label="Send message"
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#106A2E] text-white transition hover:bg-[#0D5224] disabled:opacity-40"
                        >
                            <SendHorizontal size={17} aria-hidden="true" />
                        </button>
                    </form>
                </div>
            )}
        </>
    );
}
