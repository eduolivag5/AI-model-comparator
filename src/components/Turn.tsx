import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { CheckIcon as CheckOutline, Square2StackIcon } from "@heroicons/react/24/outline";
import { Turn as TurnData, TurnAnswer } from "../hooks/useThread";

/** Un turno de la conversación: tu pregunta y la respuesta del modelo elegido en la barra de arriba. */
export default function Turn({ turn, modelId }: { turn: TurnData; modelId: string | undefined }) {
    const answer = turn.answers.find((a) => a.model.id === modelId);

    return (
        <article className="rise">
            <div className="flex justify-end">
                <p className="max-w-[85%] rounded-lg border border-label/[0.08] bg-label/[0.035] px-3.5 py-2 text-body whitespace-pre-wrap break-words">
                    {turn.prompt}
                </p>
            </div>

            <div className="pt-5 min-h-[4.5rem]">
                {!answer ? (
                    <p className="text-footnote text-label-2">Este modelo no participó en esta pregunta.</p>
                ) : answer.message ? (
                    <Answer key={answer.model.id} answer={answer} />
                ) : answer.status === "running" ? (
                    <Waiting />
                ) : (
                    <p className="fade-in text-footnote text-danger">Sin respuesta.</p>
                )}
            </div>
        </article>
    );
}

function Waiting() {
    return (
        <div className="space-y-2.5 pt-1" aria-label="Esperando la primera respuesta">
            {[92, 100, 64].map((w, i) => (
                <span
                    key={i}
                    className="shimmer block h-2.5 rounded-sm bg-label/[0.06]"
                    style={{ width: `${w}%`, animationDelay: `${i * 140}ms` }}
                />
            ))}
        </div>
    );
}

function Answer({ answer }: { answer: TurnAnswer }) {
    const [copied, setCopied] = useState(false);
    const message = answer.message!;

    if (message.error) {
        return (
            <div className="fade-in text-footnote">
                <p className="text-danger">{message.text}</p>
                {message.detail && (
                    <details className="mt-2 text-label-2">
                        <summary className="cursor-pointer select-none">Detalles técnicos</summary>
                        <p className="mt-1 break-words font-timing text-caption">{message.detail}</p>
                    </details>
                )}
            </div>
        );
    }

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(message.text);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            // El navegador no permite copiar
        }
    };

    return (
        <div className="fade-in">
            <div className="prose-answer text-body break-words">
                <ReactMarkdown>{message.text}</ReactMarkdown>
            </div>
            <button
                type="button"
                onClick={copy}
                className="mt-2 -ml-2 inline-flex items-center gap-1.5 min-h-8 px-2 rounded-md text-caption text-label-2 hover:text-label hover:bg-label/5 transition-colors"
            >
                {copied ? <CheckOutline className="w-4 h-4" aria-hidden="true" /> : <Square2StackIcon className="w-4 h-4" aria-hidden="true" />}
                {copied ? "Copiado" : "Copiar"}
            </button>
        </div>
    );
}
