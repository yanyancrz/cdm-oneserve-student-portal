import { Outlet, useLocation } from "react-router-dom";
import BottomNavigation from "../components/BottomNavigation/BottomNavigation";
import BackgroundLayout from "./BackgroundLayout";
import { Globe } from "lucide-react";

export default function StudentLayout() {
    const location = useLocation();

    // Hide the main OneServe bottom navigation whenever the user is inside a
    // subsystem that brings its own navigation (Library, Guidance, Lost & Found).
    const isLibraryPage =
        location.pathname.startsWith("/library") ||
        location.pathname.startsWith("/guidance") ||

        location.pathname.startsWith("/lost-found") ||
        location.pathname.startsWith("/clinic");

    return (
        <BackgroundLayout>

            <Outlet />

            {!isLibraryPage && <BottomNavigation />}

            {/* Available on Web indicator */}
            {!isLibraryPage && (
                <div className="fixed top-4 right-4 z-30 flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 shadow-sm">
                    <Globe size={12} className="text-[#106A2E]" />
                    Available on Web
                </div>
            )}

        </BackgroundLayout>
    );
}