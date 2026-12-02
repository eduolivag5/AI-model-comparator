import { Link, NavLink, useLocation } from "react-router-dom";
import { useUserSettings } from "../store/user";
import Avatar from "./Avatar";

const sections = [
    { text: "Chat", href: "/" },
    { text: "Modelos", href: "/models" },
    { text: "Ayuda", href: "/help" },
];

/** Marca: tres carriles de distinta longitud, como una clasificación. */
export function Mark({ className = "w-7 h-7" }: { className?: string }) {
    return (
        <svg viewBox="0 0 28 28" className={className} aria-hidden="true">
            <rect x="3" y="5" width="22" height="4.5" rx="2.25" fill="#6D4CFF" />
            <rect x="3" y="11.75" width="15" height="4.5" rx="2.25" fill="#10A37F" />
            <rect x="3" y="18.5" width="9" height="4.5" rx="2.25" fill="#3B82F6" />
        </svg>
    );
}

export default function NavBar() {
    const { username, profilePicture } = useUserSettings();
    const { pathname } = useLocation();
    const active = sections.findIndex((s) => s.href === pathname);

    return (
        <header className="relative z-20 border-b hairline bg-[rgb(var(--bar)/0.92)] pt-[env(safe-area-inset-top)]">
            <a
                href="#main"
                className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-30 focus:bg-surface focus:px-3 focus:py-2 focus:rounded-lg"
            >
                Saltar al contenido
            </a>
            <div className="mx-auto max-w-[96rem] h-14 px-3 sm:px-4 flex items-center gap-2">
                <Link to="/" className="flex items-center gap-2 h-11 shrink-0" aria-label="AI Compare, inicio">
                    <Mark className="w-6 h-6" />
                    <span className="hidden md:inline text-[0.9375rem] font-semibold tracking-tight">AI Compare</span>
                </Link>

                <nav aria-label="Secciones" className="flex-1 flex justify-center">
                    {/*
                      Todas las opciones miden lo mismo, así la píldora solo se desplaza (transform)
                      y nunca cambia de tamaño: el movimiento es continuo, sin saltos.
                    */}
                    <ul className="relative grid grid-cols-3 h-9 p-[3px] rounded-lg bg-label/[0.06]">
                        <span
                            className="absolute top-[3px] bottom-[3px] left-[3px] w-[calc((100%-6px)/3)] rounded-md bg-surface shadow-[0_1px_2px_rgb(0_0_0/0.1),0_0_0_0.5px_rgb(0_0_0/0.06)] transition-[transform,opacity] duration-[450ms] ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none"
                            style={{ transform: `translateX(${Math.max(0, active) * 100}%)`, opacity: active === -1 ? 0 : 1 }}
                            aria-hidden="true"
                        />
                        {sections.map((item) => (
                            <li key={item.href} className="relative">
                                <NavLink
                                    to={item.href}
                                    end
                                    className={({ isActive }) =>
                                        `flex items-center justify-center h-[30px] w-[5.25rem] sm:w-24 rounded-md text-footnote font-medium transition-colors duration-300 ${
                                            isActive ? "text-label" : "text-label-2 hover:text-label"
                                        }`
                                    }
                                >
                                    {item.text}
                                </NavLink>
                            </li>
                        ))}
                    </ul>
                </nav>

                <NavLink
                    to="/profile"
                    aria-label="Perfil"
                    title="Perfil"
                    className={({ isActive }) =>
                        `shrink-0 grid place-items-center w-11 h-11 rounded-full transition-shadow duration-300 ${
                            isActive ? "shadow-[0_0_0_2px_rgb(var(--label)/0.8)]" : ""
                        }`
                    }
                >
                    <Avatar name={username} picture={profilePicture} size={32} />
                </NavLink>
            </div>
        </header>
    );
}
