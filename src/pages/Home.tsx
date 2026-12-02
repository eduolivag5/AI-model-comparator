import { useEffect, useRef, useState } from "react";
import { useChatStore } from "../store/chats";
import { useModelsStore } from "../store/models";
import { useStatsStore } from "../store/stats";
import { ModelError } from "../config/api";
import { useThread } from "../hooks/useThread";
import Composer from "../components/Composer";
import Turn from "../components/Turn";
import ModelBar from "../components/ModelBar";

const countWords = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;

const suggestions = [
    "Explica la relatividad a un niño de 10 años",
    "Una función en JavaScript que invierta una cadena",
    "¿Qué pesa más, un kilo de plumas o uno de hierro?",
    "Las causas de la Revolución francesa en 3 puntos",
];

/** Una sola conversación: cada pregunta va a todos los modelos elegidos y sus respuestas se agrupan bajo ella. */
export default function Home() {
    const { addMessage, setPending } = useChatStore();
    const { selectedModels } = useModelsStore();
    const recordRace = useStatsStore((s) => s.recordRace);
    const { turns } = useThread();
    const [draft, setDraft] = useState<{ text: string; id: number }>();
    const scrollRef = useRef<HTMLDivElement>(null);
    const [picked, setPicked] = useState<string | null>(null);

    // Modelo cuyas respuestas se ven: el que elijas arriba; si no, el primero en responder la última pregunta
    const last = turns[turns.length - 1];
    const latest = Object.fromEntries((last?.answers ?? []).map((x) => [x.model.id, x]));
    const fastest = last?.answers.find((x) => x.place === 1)?.model.id;
    const active = picked && selectedModels.some((m) => m.id === picked) ? picked : fastest ?? selectedModels[0]?.id;

    // Nueva pregunta: baja hasta ella. Nueva respuesta: solo si ya estabas abajo (no interrumpe la lectura).
    const answered = last?.answers.filter((a) => a.status !== "running").length ?? 0;
    const lastTurns = useRef(turns.length);
    useEffect(() => {
        const el = scrollRef.current;
        if (!el) return;
        const isNewTurn = turns.length !== lastTurns.current;
        lastTurns.current = turns.length;
        const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 240;
        if (isNewTurn || nearBottom) {
            const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            el.scrollTo({ top: el.scrollHeight, behavior: reduce ? "auto" : "smooth" });
        }
    }, [turns.length, answered]);

    async function handleSendMessage(message: string) {
        setDraft(undefined);
        setPicked(null);
        const turnId = Date.now();
        const results: Record<string, { ms: number; words: number } | null> = {};

        await Promise.allSettled(
            selectedModels.map(async (model) => {
                addMessage(model.id, { sender: "user", text: message, timestamp: new Date().toISOString(), turnId });
                const startedAt = performance.now();
                setPending(model.id, startedAt);
                try {
                    const text = (await model.function(message)).trim();
                    const durationMs = performance.now() - startedAt;
                    results[model.id] = { ms: durationMs, words: countWords(text) };
                    addMessage(model.id, { sender: "assistant", text, timestamp: new Date().toISOString(), turnId, durationMs });
                } catch (err) {
                    results[model.id] = null;
                    const e = err instanceof ModelError ? err : undefined;
                    addMessage(model.id, {
                        sender: "assistant",
                        text: e?.userMessage ?? "El modelo no ha respondido. Vuelve a intentarlo.",
                        detail: e?.detail,
                        error: true,
                        timestamp: new Date().toISOString(),
                        turnId,
                    });
                } finally {
                    setPending(model.id, undefined);
                }
            })
        );

        recordRace(results);
    }

    return (
        <div className="flex-1 min-w-0 flex flex-col">
            <ModelBar models={selectedModels} latest={latest} active={active} onSelect={setPicked} />

            <div ref={scrollRef} id="thread" role="tabpanel" className="flex-1 min-h-0 overflow-y-auto overscroll-contain">
                {turns.length === 0 ? (
                    <EmptyChat onPick={(text) => setDraft({ text, id: Date.now() })} />
                ) : (
                    <div className="mx-auto max-w-2xl px-4 sm:px-6 py-8 sm:py-10 space-y-12">
                        {turns.map((turn) => (
                            <Turn key={turn.id} turn={turn} modelId={active} />
                        ))}
                    </div>
                )}
            </div>

            {/* Redactor fijo abajo: forma parte del diseño (no flota encima del contenido) */}
            <div className="shrink-0 px-4 sm:px-6 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
                <div className="mx-auto max-w-2xl">
                    <Composer onSend={handleSendMessage} draft={draft} />
                </div>
            </div>
        </div>
    );
}

/** Conversación vacía: un saludo y unas preguntas de ejemplo discretas. */
function EmptyChat({ onPick }: { onPick: (text: string) => void }) {
    const { selectedModels } = useModelsStore();

    return (
        <div className="min-h-full flex flex-col justify-center mx-auto max-w-2xl px-4 sm:px-6 py-10">
            <div className="rise">
                <h1 className="text-[1.5rem] font-semibold tracking-tight">¿Qué quieres preguntar?</h1>
                <p className="mt-1.5 text-footnote text-label-2">
                    Cada pregunta llega a todos los modelos activados. Tienes <strong className="font-semibold text-label">10 mensajes al día</strong>.
                </p>
                {selectedModels.length === 0 && (
                    <p className="mt-1 text-footnote text-label-2">Activa al menos un modelo con el botón «Modelos» de arriba.</p>
                )}
                <ul className="mt-8 space-y-0.5">
                    {suggestions.map((text) => (
                        <li key={text}>
                            <button
                                type="button"
                                onClick={() => onPick(text)}
                                className="text-left min-h-9 py-1.5 text-footnote text-label-2 hover:text-label transition-colors duration-200"
                            >
                                {text}
                            </button>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
}
