import { CSSProperties, useEffect, useRef, useState } from "react";
import { AdjustmentsHorizontalIcon } from "@heroicons/react/20/solid";
import { models } from "../data/models";
import { useModelsStore } from "../store/models";
import { Model } from "../types";
import ModelLogo from "./ModelLogo";

/**
 * Botón «Modelos» de la barra superior: abre un panel con todos los modelos,
 * su estado y un interruptor para activarlos o desactivarlos.
 */
export default function ModelPicker() {
    const { selectedModels } = useModelsStore();
    const [open, setOpen] = useState(false);
    const rootRef = useRef<HTMLDivElement>(null);
    const buttonRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        if (!open) return;
        const onDown = (e: PointerEvent) => {
            if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
        };
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                setOpen(false);
                buttonRef.current?.focus();
            }
        };
        document.addEventListener("pointerdown", onDown);
        document.addEventListener("keydown", onKey);
        return () => {
            document.removeEventListener("pointerdown", onDown);
            document.removeEventListener("keydown", onKey);
        };
    }, [open]);

    const available = models.filter((m) => m.active);
    const unavailable = models.filter((m) => !m.active);

    return (
        <div ref={rootRef} className="relative">
            <button
                ref={buttonRef}
                type="button"
                aria-expanded={open}
                aria-controls="model-sheet"
                onClick={() => setOpen((v) => !v)}
                aria-label={`Activar o desactivar modelos (${selectedModels.length} activados)`}
                title="Activar o desactivar modelos"
                className={`inline-flex items-center gap-1.5 h-9 px-2 rounded-md border text-footnote font-medium transition-colors ${
                    open ? "border-label/20 bg-label/5 text-label" : "border-label/[0.12] text-label-2 hover:text-label hover:bg-label/5"
                }`}
            >
                <AdjustmentsHorizontalIcon className="w-4 h-4" aria-hidden="true" />
                <span className="font-timing text-caption tabular-nums">{selectedModels.length}</span>
            </button>

            {open && (
                <div
                    id="model-sheet"
                    role="dialog"
                    aria-label="Modelos que responden"
                    style={{ transformOrigin: "top right" }}
                    className="sheet-enter absolute z-30 top-full right-0 mt-2 w-[min(22rem,calc(100vw-1.5rem))] max-h-[60dvh] overflow-y-auto rounded-lg border border-label/[0.1] bg-surface shadow-[0_12px_32px_-8px_rgb(0_0_0/0.25)] p-1"
                >
                    <p className="px-3 pt-2 pb-1 text-caption font-semibold uppercase tracking-wider text-label-2">Disponibles</p>
                    <ul>
                        {available.map((m) => (
                            <ModelSwitch key={m.id} model={m} />
                        ))}
                    </ul>
                    {unavailable.length > 0 && (
                        <>
                            <p className="px-3 pt-3 pb-1 text-caption font-semibold uppercase tracking-wider text-label-2">No disponibles ahora</p>
                            <ul>
                                {unavailable.map((m) => (
                                    <li key={m.id} className="flex items-center gap-3 px-3 min-h-11 opacity-50">
                                        <span className="grayscale"><ModelLogo model={m} size="sm" /></span>
                                        <span className="flex-1 min-w-0 text-footnote truncate">{m.name}</span>
                                        <span className="text-caption text-label-2">Sin plan gratuito</span>
                                    </li>
                                ))}
                            </ul>
                        </>
                    )}
                </div>
            )}
        </div>
    );
}

/** Fila con interruptor. El pulgar se mueve con transform; el color de fondo cambia sin animar el tamaño. */
export function ModelSwitch({ model, detail, large }: { model: Model; detail?: string; large?: boolean }) {
    const { selectedModels, toggleModel } = useModelsStore();
    const on = selectedModels.some((m) => m.id === model.id);

    return (
        <li>
            <button
                type="button"
                role="switch"
                aria-checked={on}
                onClick={() => toggleModel(model.id)}
                style={{ "--lane": model.color } as CSSProperties}
                className={`w-full flex items-center gap-3 px-3 rounded-md text-left hover:bg-label/5 transition-colors ${large ? "min-h-[4.5rem] gap-4" : "min-h-12"}`}
            >
                <ModelLogo model={model} size={large ? "md" : "sm"} />
                <span className="flex-1 min-w-0">
                    <span className={`block font-semibold truncate ${large ? "font-display text-headline" : "text-footnote"}`}>{model.name}</span>
                    <span className="block text-caption text-label-2 truncate">{detail ?? model.company}</span>
                </span>
                <span
                    className="relative shrink-0 w-10 h-6 rounded-full transition-colors duration-200"
                    style={{ background: on ? model.color : "rgb(var(--label) / 0.16)" }}
                    aria-hidden="true"
                >
                    <span
                        className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform duration-200 ease-[cubic-bezier(.2,.8,.2,1)] ${on ? "translate-x-4" : ""}`}
                    />
                </span>
            </button>
        </li>
    );
}
