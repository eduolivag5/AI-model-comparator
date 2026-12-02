import { KeyboardEvent, useEffect, useRef, useState } from "react";
import { ArrowUpIcon } from "@heroicons/react/20/solid";
import { TrashIcon } from "@heroicons/react/24/outline";
import { useChatStore } from "../store/chats";
import { useModelsStore } from "../store/models";

const MAX_SENDS_PER_DAY = 10;
const DAY = 24 * 60 * 60 * 1000;

const getSendsFromStorage = (): number[] => {
    const storedData = localStorage.getItem("send_history");
    if (!storedData) return [];
    const now = Date.now();
    return (JSON.parse(storedData) as number[]).filter((t) => now - t < DAY);
};

interface ComposerProps {
    onSend: (message: string) => void;
    /** Texto para rellenar el campo (p. ej. al elegir una pregunta de ejemplo) */
    draft?: { text: string; id: number };
}

export default function Composer({ onSend, draft }: ComposerProps) {
    const [message, setMessage] = useState("");
    const [sendCount, setSendCount] = useState(() => getSendsFromStorage().length);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    const { messages, pending, deleteMessages } = useChatStore();
    const { selectedModels } = useModelsStore();

    const remaining = Math.max(0, MAX_SENDS_PER_DAY - sendCount);
    const isBusy = Object.values(pending).some((v) => v !== undefined);
    const hasHistory = Object.values(messages).some((list) => list.length > 0);
    const noModels = selectedModels.length === 0;
    const canSend = message.trim().length > 0 && !noModels && remaining > 0 && !isBusy;

    // Al abrir la app el cursor ya está en el campo (solo con puntero fino: en móvil no abre el teclado de golpe)
    useEffect(() => {
        if (window.matchMedia("(pointer: fine)").matches) textareaRef.current?.focus();
    }, []);

    useEffect(() => {
        if (draft) {
            setMessage(draft.text);
            textareaRef.current?.focus();
        }
    }, [draft]);

    useEffect(() => {
        const el = textareaRef.current;
        if (!el) return;
        el.style.height = "auto";
        el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
    }, [message]);

    const handleSend = () => {
        if (!canSend) return;
        const updatedSends = [...getSendsFromStorage(), Date.now()];
        localStorage.setItem("send_history", JSON.stringify(updatedSends));
        setSendCount(updatedSends.length);
        onSend(message.trim());
        setMessage("");
    };

    const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            handleSend();
        }
    };

    const hint = noModels
        ? "Elige al menos un modelo."
        : remaining === 0
            ? "Has usado los 10 mensajes de hoy. Vuelve en 24 horas."
            : isBusy
                ? "Espera a que respondan todos para enviar otra pregunta."
                : null;

    return (
        <div>
            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    handleSend();
                }}
                className="flex items-end gap-2 rounded-lg border border-label/[0.14] bg-surface pl-3.5 pr-1.5 py-1.5 shadow-[0_1px_2px_rgb(0_0_0/0.04)] transition-colors duration-200 focus-within:border-label/30"
            >
                <label htmlFor="prompt" className="sr-only">Pregunta para los modelos</label>
                <textarea
                    id="prompt"
                    ref={textareaRef}
                    rows={1}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={noModels ? "Elige un modelo para empezar" : "Escribe tu pregunta"}
                    className="flex-1 resize-none bg-transparent py-1.5 text-body leading-6 placeholder:text-label-2 focus:outline-none focus-visible:outline-none"
                    aria-describedby="composer-meta"
                />
                <button
                    type="submit"
                    disabled={!canSend}
                    aria-label="Enviar"
                    title="Enviar (Intro)"
                    className="shrink-0 grid place-items-center w-8 h-8 rounded-md bg-label text-bg transition-opacity duration-200 disabled:opacity-20 disabled:cursor-not-allowed"
                >
                    <ArrowUpIcon className="w-4 h-4" aria-hidden="true" />
                </button>
            </form>

            <div className="flex items-center gap-2 mt-1.5 min-h-8">
                <UsageMeter id="composer-meta" remaining={remaining} max={MAX_SENDS_PER_DAY} />
                <span className="flex-1" />
                {hasHistory && (
                    <button
                        type="button"
                        onClick={() => {
                            setMessage("");
                            deleteMessages();
                        }}
                        disabled={isBusy}
                        aria-label="Borrar conversación"
                        title="Borrar conversación"
                        className="grid place-items-center w-8 h-8 rounded-md text-label-2 hover:bg-label/5 hover:text-label disabled:opacity-40 transition-colors"
                    >
                        <TrashIcon className="w-[18px] h-[18px]" aria-hidden="true" />
                    </button>
                )}
            </div>
            {hint && (
                <p role="status" className={`px-1 text-caption ${remaining === 0 ? "text-danger" : "text-label-2"}`}>
                    {hint}
                </p>
            )}
        </div>
    );
}

/**
 * Límite diario bien visible: 10 marcas (una por mensaje) y el texto de cuántos quedan.
 * Verde mientras quede más de la mitad, amarillo al consumir la mitad y rojo con menos de 3.
 */
function UsageMeter({ id, remaining, max }: { id: string; remaining: number; max: number }) {
    const level = remaining < 3 ? "danger" : remaining <= max / 2 ? "warning" : "success";
    const tone = { success: "text-success", warning: "text-warning", danger: "text-danger" }[level];
    const fill = { success: "bg-success", warning: "bg-warning", danger: "bg-danger" }[level];

    return (
        <div id={id} className="flex items-center gap-2.5 text-caption text-label-2">
            <span className="flex gap-[3px]" aria-hidden="true">
                {Array.from({ length: max }, (_, i) => (
                    <span
                        key={i}
                        className={`w-1.5 h-3 rounded-[1px] transition-colors duration-300 ${i < remaining ? fill : "bg-label/[0.12]"}`}
                    />
                ))}
            </span>
            <span>
                <span className={`font-semibold tabular-nums transition-colors duration-300 ${tone}`}>{remaining}</span> de {max} mensajes hoy
                <span className="hidden sm:inline"> · límite diario</span>
            </span>
        </div>
    );
}
