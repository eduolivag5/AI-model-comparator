import { KeyboardEvent } from "react";
import { CheckIcon, XMarkIcon } from "@heroicons/react/16/solid";
import { models as catalog } from "../data/models";
import { Model } from "../types";
import { TurnAnswer } from "../hooks/useThread";
import { formatDuration } from "../utils/time";
import ModelLogo from "./ModelLogo";
import ModelPicker from "./ModelPicker";

interface Props {
    /** Modelos activados */
    models: Model[];
    /** Estado de cada modelo en la última pregunta */
    latest: Record<string, TurnAnswer | undefined>;
    active: string | undefined;
    onSelect: (id: string) => void;
}

const available = catalog.filter((m) => m.active);
const EASE = "ease-[cubic-bezier(.22,1,.36,1)]";

/**
 * Barra fija de modelos bajo la navegación.
 * Siempre están todas las pestañas de los modelos disponibles: al activar uno, su pestaña crece desde
 * ancho 0 y aparece con un fundido; al desactivarlo, se encoge y se desvanece. Así el resto se reparte
 * el espacio de forma continua, sin saltos. Cada pestaña tiene dos líneas fijas (nombre y estado).
 */
export default function ModelBar({ models, latest, active, onSelect }: Props) {
    const index = Math.max(0, models.findIndex((m) => m.id === active));
    const onIds = new Set(models.map((m) => m.id));

    const onKey = (e: KeyboardEvent) => {
        if (models.length === 0 || (e.key !== "ArrowRight" && e.key !== "ArrowLeft")) return;
        e.preventDefault();
        const next = (index + (e.key === "ArrowRight" ? 1 : -1) + models.length) % models.length;
        onSelect(models[next].id);
        document.getElementById(`tab-${models[next].id}`)?.focus();
    };

    return (
        <div className="relative z-20 shrink-0 border-b hairline">
            <div className="mx-auto max-w-2xl pl-1 pr-2 sm:px-6 flex items-center gap-1 sm:gap-2">
                <div className="relative flex-1 min-w-0 h-16">
                    {/* Aviso cuando no hay ninguno activado: aparece y desaparece con un fundido */}
                    <p
                        className={`absolute inset-0 flex items-center px-2 text-footnote text-label-2 transition-opacity duration-300 ${
                            models.length === 0 ? "opacity-100" : "opacity-0 pointer-events-none"
                        }`}
                        aria-hidden={models.length > 0}
                    >
                        Ningún modelo activado. Actívalos con el botón de la derecha.
                    </p>

                    <div role="tablist" aria-label="Ver respuestas de" onKeyDown={onKey} className="flex h-full">
                        {available.map((m) => {
                            const on = onIds.has(m.id);
                            const selected = on && m.id === active;
                            return (
                                <button
                                    key={m.id}
                                    id={`tab-${m.id}`}
                                    type="button"
                                    role="tab"
                                    aria-selected={selected}
                                    aria-controls="thread"
                                    tabIndex={selected ? 0 : -1}
                                    inert={!on}
                                    onClick={() => onSelect(m.id)}
                                    // flex-grow casi 0 (no 0 exacto) para que el navegador interpole el ancho sin saltar
                                    style={{ flexGrow: on ? 1 : 0.0001, flexBasis: 0 }}
                                    className={`relative h-full min-w-0 overflow-hidden flex flex-col items-center justify-center gap-0.5 transition-[flex-grow,opacity,color] duration-500 ${EASE} motion-reduce:transition-none ${
                                        on ? "opacity-100" : "opacity-0"
                                    } ${selected ? "text-label" : "text-label-2 hover:text-label"}`}
                                >
                                    <span className="max-w-full min-w-0 px-1 sm:px-2 flex items-center gap-2">
                                        {/* Logo junto al nombre (en móvil va en la línea de estado) */}
                                        <span className="hidden sm:block">
                                            <ModelLogo model={m} size="sm" />
                                        </span>
                                        <span className="truncate text-caption sm:text-footnote font-medium">{m.name}</span>
                                    </span>
                                    <span className="h-5 flex items-center gap-1 text-caption text-label-2 whitespace-nowrap">
                                        {/* En móvil el logo va en esta línea para que el nombre no se corte */}
                                        <span className="sm:hidden mr-0.5">
                                            <ModelLogo model={m} size="xs" />
                                        </span>
                                        <Status answer={on ? latest[m.id] : undefined} />
                                    </span>
                                    {/* Subrayado de la pestaña activa: crece desde el centro (solo transform) */}
                                    <span
                                        className={`absolute inset-x-1 sm:inset-x-2 bottom-0 h-[2px] bg-label origin-center transition-transform duration-300 ${EASE} motion-reduce:transition-none`}
                                        style={{ transform: `scaleX(${selected ? 1 : 0})` }}
                                        aria-hidden="true"
                                    />
                                </button>
                            );
                        })}
                    </div>
                </div>
                <ModelPicker />
            </div>
        </div>
    );
}

function Status({ answer }: { answer?: TurnAnswer }) {
    if (!answer) return <span>Listo</span>;
    if (answer.status === "running") {
        return (
            <>
                <span className="w-3 h-3 rounded-full border-[1.5px] border-label/15 border-t-label-2 animate-spin motion-reduce:animate-none" aria-hidden="true" />
                <span className="font-timing tabular-nums">{formatDuration(answer.ms ?? 0)}</span>
            </>
        );
    }
    if (answer.status === "error") {
        return (
            <>
                <XMarkIcon className="pop w-3.5 h-3.5 text-danger" aria-hidden="true" />
                Sin respuesta
            </>
        );
    }
    return (
        <>
            <CheckIcon className="pop w-3.5 h-3.5 text-success" aria-hidden="true" />
            <span className="font-timing tabular-nums">{formatDuration(answer.ms ?? 0)}</span>
            <span className="sr-only">, ha respondido</span>
        </>
    );
}
