import { useCallback, useEffect, useRef, useState } from "react";
import { API_BASE, authHeaders, formatDate, outlineButton } from "./userAdminUtils";

export default function UserSupportingDocument({ userId }) {
    const [document, setDocument] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [previewUrl, setPreviewUrl] = useState("");
    const [originalUrl, setOriginalUrl] = useState("");
    const [previewLoading, setPreviewLoading] = useState(false);
    const [previewError, setPreviewError] = useState("");
    const [fullScreen, setFullScreen] = useState(false);
    const requestRef = useRef(null);
    const objectUrlRef = useRef("");
    const endpoint = `${API_BASE}/${userId}/supporting-document`;
    const isImage = document?.contentType?.startsWith("image/");
    const isPdf = document?.contentType === "application/pdf";

    useEffect(() => {
        const controller = new AbortController();
        fetch(endpoint, { headers: authHeaders(), signal: controller.signal })
            .then(async (response) => {
                if (response.status === 404) return null;
                if (!response.ok) throw new Error("Unable to load supporting document.");
                return response.json();
            })
            .then((data) => { if (!controller.signal.aborted) setDocument(data); })
            .catch((err) => { if (!controller.signal.aborted) setError(err.message); })
            .finally(() => { if (!controller.signal.aborted) setLoading(false); });
        return () => controller.abort();
    }, [endpoint]);

    const loadPreview = useCallback(async (openAfterLoad = false, thumbnail = false) => {
        if (previewUrl || requestRef.current) {
            if (openAfterLoad && previewUrl) setFullScreen(true);
            return;
        }

        const controller = new AbortController();
        requestRef.current = controller;
        setPreviewLoading(true);
        setPreviewError("");

        try {
            const response = await fetch(`${endpoint}/${thumbnail ? "thumbnail" : "content"}`, {
                headers: authHeaders(),
                signal: controller.signal,
            });
            if (!response.ok) throw new Error("Unable to open supporting document. Please try again.");

            const blob = await response.blob();
            if (controller.signal.aborted) return;

            const objectUrl = URL.createObjectURL(blob);
            objectUrlRef.current = objectUrl;
            setPreviewUrl(objectUrl);
            if (openAfterLoad) setFullScreen(true);
        } catch (err) {
            if (!controller.signal.aborted) setPreviewError(err.message);
        } finally {
            if (requestRef.current === controller) requestRef.current = null;
            if (!controller.signal.aborted) setPreviewLoading(false);
        }
    }, [endpoint, previewUrl]);

    useEffect(() => {
        if (isImage) loadPreview(false, true);
    }, [isImage, loadPreview]);

    const openImage = useCallback(async () => {
        if (originalUrl) {
            setFullScreen(true);
            return;
        }
        setPreviewLoading(true);
        setPreviewError("");
        try {
            const response = await fetch(`${endpoint}/content`, { headers: authHeaders() });
            if (!response.ok) throw new Error("Unable to open supporting document. Please try again.");
            const url = URL.createObjectURL(await response.blob());
            objectUrlRef.current = [objectUrlRef.current, url].filter(Boolean).join("|");
            setOriginalUrl(url);
            setFullScreen(true);
        } catch (err) {
            setPreviewError(err.message);
        } finally {
            setPreviewLoading(false);
        }
    }, [endpoint, originalUrl]);

    useEffect(() => () => {
        requestRef.current?.abort();
        if (objectUrlRef.current) objectUrlRef.current.split("|").forEach(URL.revokeObjectURL);
    }, []);

    useEffect(() => {
        if (!fullScreen) return undefined;
        const onKeyDown = (event) => {
            if (event.key === "Escape") setFullScreen(false);
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [fullScreen]);

    return (
        <>
            <section className="mt-4 rounded-xl border border-gray-200 p-3" aria-label="Supporting document">
                <h3 className="text-sm font-semibold text-gray-700">Supporting document</h3>
                {loading ? <p className="mt-2 text-xs text-gray-500">Loading document details...</p>
                    : !document && !error ? <p className="mt-2 text-xs text-gray-500">No supporting document uploaded.</p>
                    : document && <>
                        <p className="mt-2 break-all text-sm text-gray-700">{document.fileName}</p>
                        <p className="mt-1 text-xs text-gray-500">
                            Uploaded {formatDate(document.uploadedAtUtc)} · {(document.size / 1024 / 1024).toFixed(2)} MB
                        </p>

                        {isImage && (
                            <div className="mt-3">
                                {previewUrl ? (
                                    <button
                                        type="button"
                                        onClick={openImage}
                                        disabled={previewLoading}
                                        aria-label="Open supporting document image full screen"
                                        className="group block overflow-hidden rounded-lg border border-gray-200 bg-gray-50 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#106A2E]"
                                    >
                                        <img
                                            src={previewUrl}
                                            alt="Preview of uploaded supporting document. Click to view full screen."
                                            className="h-28 w-44 object-contain transition group-hover:scale-[1.03]"
                                        />
                                        <span className="block border-t border-gray-200 px-2 py-1.5 text-[11px] font-medium text-gray-600">
                                            {previewLoading ? "Opening full photo…" : "Click photo to view full screen"}
                                        </span>
                                    </button>
                                ) : (
                                    <div className="flex h-28 w-44 items-center justify-center rounded-lg border border-gray-200 bg-gray-50 px-3 text-center">
                                        <span className="text-xs text-gray-500" role={previewError ? "alert" : "status"}>
                                            {previewLoading ? "Loading photo preview…" : previewError || "Preparing photo preview…"}
                                        </span>
                                    </div>
                                )}
                            </div>
                        )}

                        {isPdf && (
                            <button
                                type="button"
                                disabled={previewLoading}
                                className={`${outlineButton} mt-3`}
                                onClick={() => loadPreview(true)}
                            >
                                {previewLoading ? "Loading PDF…" : previewUrl ? "Open PDF preview" : "Preview PDF"}
                            </button>
                        )}

                        {!isImage && !isPdf && (
                            <p className="mt-2 text-xs text-gray-500">Preview is not available for this file type.</p>
                        )}
                        {previewError && isImage && (
                            <button type="button" onClick={() => loadPreview()} className="mt-2 text-xs font-semibold text-[#0E3B22] underline">
                                Could not load preview. Retry
                            </button>
                        )}
                        {(isImage ? originalUrl : previewUrl) && (
                            <a href={isImage ? originalUrl : previewUrl} download={document.fileName} className="mt-2 inline-block text-xs font-semibold text-[#0E3B22] underline">
                                Download document
                            </a>
                        )}
                    </>}
                {error && <p role="alert" className="mt-2 text-xs text-red-700">{error}</p>}
            </section>

            {fullScreen && previewUrl && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-label={`Supporting document preview: ${document?.fileName || "document"}`}
                    className="fixed inset-0 z-[100] flex flex-col bg-black/95 p-3 sm:p-5"
                >
                    <div className="flex min-h-12 items-center justify-between gap-3 text-white">
                        <p className="min-w-0 truncate text-sm font-medium">{document?.fileName}</p>
                        <div className="flex shrink-0 items-center gap-3">
                            <a href={isImage ? (originalUrl || previewUrl) : previewUrl} download={document?.fileName} className="text-xs font-semibold underline underline-offset-2">
                                Download
                            </a>
                            <button
                                type="button"
                                onClick={() => setFullScreen(false)}
                                aria-label="Close full screen preview"
                                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-2xl text-white hover:bg-white/25"
                            >
                                ×
                            </button>
                        </div>
                    </div>
                    {isPdf ? (
                        <iframe title={`PDF preview: ${document?.fileName}`} src={previewUrl} className="mt-2 min-h-0 flex-1 rounded-lg bg-white" />
                    ) : (
                        <img src={originalUrl || previewUrl} alt={`Full-screen view of ${document?.fileName}`} className="min-h-0 flex-1 object-contain" />
                    )}
                </div>
            )}
        </>
    );
}
