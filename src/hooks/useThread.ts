import { useMemo } from "react";
import { useChatStore } from "../store/chats";
import { models } from "../data/models";
import { Message, Model } from "../types";
import { useNow } from "../utils/time";

export type AnswerStatus = "running" | "done" | "error";

export interface TurnAnswer {
    model: Model;
    status: AnswerStatus;
    /** Tiempo final, o transcurrido mientras genera (ms) */
    ms?: number;
    /** Puesto entre los que respondieron bien (1 = el más rápido) */
    place?: number;
    message?: Message;
}

export interface Turn {
    id: number;
    prompt: string;
    answers: TurnAnswer[];
}

/**
 * Convierte los mensajes guardados por modelo en una sola conversación:
 * un turno por pregunta, con la respuesta (o el estado) de cada modelo que participó.
 */
export function useThread() {
    const { messages, pending } = useChatStore();
    const anyRunning = Object.values(pending).some((v) => v !== undefined);
    const now = useNow(anyRunning);

    const turns = useMemo(() => {
        const byTurn = new Map<number, Turn>();

        for (const model of models) {
            const list = messages[model.id] ?? [];
            const lastTurn = Math.max(0, ...list.map((m) => m.turnId ?? 0));

            for (const msg of list) {
                if (msg.sender !== "user" || !msg.turnId) continue;
                const turn = byTurn.get(msg.turnId) ?? { id: msg.turnId, prompt: msg.text, answers: [] };
                byTurn.set(msg.turnId, turn);

                const answer = list.find((m) => m.sender === "assistant" && m.turnId === msg.turnId);
                const startedAt = pending[model.id];
                if (answer) {
                    turn.answers.push({ model, status: answer.error ? "error" : "done", ms: answer.durationMs, message: answer });
                } else if (startedAt !== undefined && msg.turnId === lastTurn) {
                    turn.answers.push({ model, status: "running", ms: now - startedAt });
                } else {
                    // Se recargó la página a mitad de respuesta
                    turn.answers.push({ model, status: "error" });
                }
            }
        }

        const list = [...byTurn.values()].sort((a, b) => a.id - b.id);
        for (const turn of list) {
            turn.answers
                .filter((a) => a.status === "done" && a.ms !== undefined)
                .sort((a, b) => a.ms! - b.ms!)
                .forEach((a, i) => (a.place = i + 1));
        }
        return list;
    }, [messages, pending, now]);

    return { turns, anyRunning };
}
