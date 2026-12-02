import { ReactNode } from "react";

/** Contenedor de las páginas secundarias: título grande, descripción y contenido con anchura de lectura. */
export default function Page({ title, description, children, aside }: {
    title: string;
    description?: string;
    children: ReactNode;
    /** Contenido a la derecha del título (p. ej. el avatar en el perfil) */
    aside?: ReactNode;
}) {
    return (
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain">
            <div className="mx-auto max-w-3xl px-5 sm:px-8 py-8 sm:py-12">
                <div className="flex items-end gap-5">
                    <div className="flex-1 min-w-0">
                        <h1 className="text-[1.75rem] sm:text-[2rem] font-semibold tracking-tight leading-tight">{title}</h1>
                        {description && <p className="mt-2 max-w-xl text-footnote text-label-2">{description}</p>}
                    </div>
                    {aside}
                </div>
                <div className="mt-10">{children}</div>
            </div>
        </div>
    );
}

/** Encabezado de sección dentro de una página: texto pequeño en mayúsculas y una línea fina. */
export function SectionTitle({ children, id }: { children: ReactNode; id?: string }) {
    return (
        <h2 id={id} className="pb-2 border-b hairline text-caption font-semibold uppercase tracking-wider text-label-2">
            {children}
        </h2>
    );
}
