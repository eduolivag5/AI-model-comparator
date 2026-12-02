import { Link } from "react-router-dom";

export default function NotFound() {
    return (
        <div className="flex-1 grid place-items-center px-6 text-center">
            <div className="rise">
                <p className="font-timing text-footnote text-label-2">404</p>
                <h1 className="mt-2 text-[1.75rem] font-semibold tracking-tight">Esta página no existe</h1>
                <p className="mt-3 text-body text-label-2">Puede que el enlace esté mal escrito o que la página se haya movido.</p>
                <Link
                    to="/"
                    className="mt-6 inline-flex items-center min-h-10 px-4 rounded-md bg-label text-bg text-footnote font-medium transition-transform active:scale-95"
                >
                    Volver al chat
                </Link>
            </div>
        </div>
    );
}
