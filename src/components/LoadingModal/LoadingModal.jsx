export default function LoadingModal({
    message = "Loading...",
    branded = false,
}) {
    return (

        <div className="
            fixed inset-0
            bg-black/40
            backdrop-blur-sm
            flex items-center justify-center
            z-50
        ">

            <div role="status" className={`
                ${branded ? "pwa-startup-background mx-4 w-60 overflow-hidden px-5 pb-5 pt-2" : "bg-white px-8 py-6"}
                rounded-3xl
                shadow-xl
                flex flex-col items-center
            `}>

                {branded ? (
                    <div className="pwa-sign-in-art" aria-hidden="true">
                        <div className="pwa-launch-mark" />
                    </div>
                ) : (
                    <div aria-hidden="true" className="h-12 w-12 animate-spin rounded-full border-4 border-[#106A2E]/20 border-t-[#106A2E]" />
                )}

                <p className={branded ? "relative text-sm font-semibold text-[#0E3B22]" : "mt-4 text-sm font-medium text-[#1F1F1F]"}>
                    {message}
                </p>

            </div>

        </div>

    );
}
