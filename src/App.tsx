import { Outlet, useLocation } from "react-router-dom";
import NavBar from "./components/NavBar";

export default function App() {
    const { pathname } = useLocation();

    return (
        <div className="relative h-[100dvh] flex flex-col bg-bg text-label overflow-hidden">
            <NavBar />
            <main id="main" className="relative z-10 flex-1 min-h-0 flex">
                {/* La clave hace que cada página entre con un fundido suave (solo opacidad y transform) */}
                <div key={pathname} className="page-in flex-1 min-w-0 min-h-0 flex">
                    <Outlet />
                </div>
            </main>
        </div>
    );
}
