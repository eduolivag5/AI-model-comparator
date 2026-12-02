import { ChangeEvent, CSSProperties, ReactNode, useEffect, useRef, useState } from "react";
import { CameraIcon, CheckIcon } from "@heroicons/react/20/solid";
import { useUserSettings } from "../store/user";
import { useStatsStore } from "../store/stats";
import { models } from "../data/models";
import Page, { SectionTitle } from "../components/Page";
import Avatar from "../components/Avatar";
import ModelLogo from "../components/ModelLogo";
import { formatDuration } from "../utils/time";

/** Muestra «Guardado» un momento después de cada cambio (los cambios se guardan solos). */
function useSavedFlash() {
    const [saved, setSaved] = useState(false);
    const timer = useRef<number | undefined>(undefined);
    useEffect(() => () => window.clearTimeout(timer.current), []);
    return {
        saved,
        flash: () => {
            setSaved(true);
            window.clearTimeout(timer.current);
            timer.current = window.setTimeout(() => setSaved(false), 1600);
        },
    };
}

const MAX_PHOTO_BYTES = 1.5 * 1024 * 1024;

export default function Profile() {
    const { username, setUsername, email, setEmail, profilePicture, setProfilePicture, language, setLanguage } = useUserSettings();
    const { saved, flash } = useSavedFlash();
    const [emailDraft, setEmailDraft] = useState(email);
    const [photoError, setPhotoError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const emailValid = emailDraft === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailDraft);

    const handleImageUpload = (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        event.target.value = "";
        if (!file) return;
        if (file.size > MAX_PHOTO_BYTES) {
            setPhotoError("La foto pesa demasiado. Elige una de menos de 1,5 MB.");
            return;
        }
        setPhotoError(null);
        const reader = new FileReader();
        reader.onload = () => {
            setProfilePicture(reader.result as string);
            flash();
        };
        reader.readAsDataURL(file);
    };

    return (
        <Page
            title={username.trim() || "Tu perfil"}
            description="Los cambios se guardan solos, en este navegador."
            aside={
                <div className="relative shrink-0">
                    <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="group relative block rounded-full transition-transform duration-200 active:scale-95"
                        aria-label={profilePicture ? "Cambiar foto de perfil" : "Añadir foto de perfil"}
                    >
                        <span className="sm:hidden"><Avatar name={username} picture={profilePicture} size={72} /></span>
                        <span className="hidden sm:block"><Avatar name={username} picture={profilePicture} size={112} /></span>
                        <span className="absolute -bottom-0.5 -right-0.5 grid place-items-center w-8 h-8 rounded-md bg-label text-bg ring-[3px] ring-[rgb(var(--bg))] transition-transform duration-200 group-hover:scale-110">
                            <CameraIcon className="w-4 h-4" aria-hidden="true" />
                        </span>
                    </button>
                    <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleImageUpload} />
                </div>
            }
        >
            <p role="status" aria-live="polite" className={`-mt-7 mb-3 h-4 flex items-center gap-1 text-caption font-medium text-success transition-opacity duration-300 ${saved ? "opacity-100" : "opacity-0"}`}>
                <CheckIcon className="w-4 h-4" aria-hidden="true" />
                Guardado
            </p>

            <section aria-labelledby="me-title">
                <SectionTitle id="me-title">Tus datos</SectionTitle>
                <Field label="Nombre" htmlFor="username">
                    <input
                        id="username"
                        type="text"
                        autoComplete="nickname"
                        placeholder="Cómo quieres que te llamemos"
                        value={username}
                        maxLength={40}
                        onChange={(e) => {
                            setUsername(e.target.value);
                            flash();
                        }}
                        className="w-full bg-transparent text-body sm:text-right placeholder:text-label-2 focus:outline-none"
                    />
                </Field>
                <Field label="Email" htmlFor="email" error={emailValid ? undefined : "Revisa el email: falta la @ o el dominio."}>
                    <input
                        id="email"
                        type="email"
                        autoComplete="email"
                        inputMode="email"
                        placeholder="nombre@ejemplo.com"
                        value={emailDraft}
                        aria-invalid={!emailValid}
                        onChange={(e) => {
                            const v = e.target.value.trim();
                            setEmailDraft(v);
                            if (v === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) {
                                setEmail(v);
                                flash();
                            }
                        }}
                        className="w-full bg-transparent text-body sm:text-right placeholder:text-label-2 focus:outline-none"
                    />
                </Field>
                <Field label="Idioma" htmlFor="language">
                    <select
                        id="language"
                        value={language}
                        onChange={(e) => {
                            setLanguage(e.target.value);
                            flash();
                        }}
                        className="w-full sm:w-auto bg-transparent text-body sm:text-right focus:outline-none cursor-pointer"
                    >
                        <option value="es">Español</option>
                        <option value="en">Inglés</option>
                    </select>
                </Field>
                {(profilePicture || photoError) && (
                    <div className="flex items-center gap-3 min-h-12 border-b hairline">
                        {photoError && <p role="alert" className="flex-1 text-footnote text-danger">{photoError}</p>}
                        {profilePicture && (
                            <button
                                type="button"
                                onClick={() => {
                                    setProfilePicture(null);
                                    flash();
                                }}
                                className="ml-auto min-h-10 -mr-3 px-3 rounded-md text-footnote font-medium text-danger hover:bg-danger/10 transition-colors"
                            >
                                Quitar foto
                            </button>
                        )}
                    </div>
                )}
            </section>

            <Stats />
        </Page>
    );
}

function Field({ label, htmlFor, error, children }: { label: string; htmlFor: string; error?: string; children: ReactNode }) {
    return (
        <div className="border-b hairline focus-within:border-accent transition-colors">
            <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-6 py-3 sm:py-0 sm:min-h-14">
                <label htmlFor={htmlFor} className="shrink-0 text-footnote sm:text-body font-medium text-label-2 sm:text-label sm:w-32">
                    {label}
                </label>
                <div className="flex-1 min-w-0 flex sm:justify-end">{children}</div>
            </div>
            {error && <p className="pb-2 text-caption text-danger sm:text-right">{error}</p>}
        </div>
    );
}

/** Estadísticas: totales y tiempo medio de cada modelo en barras de su color. */
function Stats() {
    const { races, byModel, reset } = useStatsStore();
    const [confirming, setConfirming] = useState(false);

    const rows = models
        .filter((m) => byModel[m.id]?.races)
        .map((m) => {
            const s = byModel[m.id];
            return { model: m, ...s, avg: s.finished ? s.totalMs / s.finished : null };
        })
        .sort((a, b) => b.wins - a.wins || (a.avg ?? Infinity) - (b.avg ?? Infinity));

    const maxAvg = Math.max(1, ...rows.map((r) => r.avg ?? 0));
    const champion = rows[0]?.wins ? rows[0] : undefined;
    const totalWins = rows.reduce((n, r) => n + r.wins, 0);

    return (
        <section aria-labelledby="stats-title" className="mt-14">
            <SectionTitle id="stats-title">Estadísticas</SectionTitle>

            {races === 0 ? (
                <p className="mt-4 text-body text-label-2">
                    Aún no has hecho ninguna pregunta. Cuando la hagas, aquí verás qué modelo responde antes.
                </p>
            ) : (
                <>
                    <dl className="mt-6 grid grid-cols-3 gap-4">
                        <Stat label="Preguntas" value={String(races)} />
                        <Stat label="Comparadas" value={String(totalWins)} />
                        <Stat
                            label="Más veces el más rápido"
                            value={champion ? champion.model.name : "—"}
                            color={champion?.model.color}
                            small
                        />
                    </dl>

                    <h3 className="mt-10 text-footnote font-semibold">Tiempo medio de respuesta</h3>
                    <ul className="mt-3 space-y-3">
                        {rows.map((r) => (
                            <li key={r.model.id} className="grid grid-cols-[1.5rem_minmax(0,8rem)_minmax(0,1fr)_4.5rem] items-center gap-3" style={{ "--lane": r.model.color } as CSSProperties}>
                                <ModelLogo model={r.model} size="sm" />
                                <span className="text-footnote font-medium truncate">{r.model.name}</span>
                                <span className="relative h-1.5 rounded-sm bg-label/[0.07] overflow-hidden" aria-hidden="true">
                                    <span
                                        className="grow-bar absolute inset-0 rounded-sm origin-left"
                                        style={{ transform: `scaleX(${r.avg ? r.avg / maxAvg : 0})`, background: r.model.color }}
                                    />
                                </span>
                                <span className="text-right font-timing text-footnote">
                                    {r.avg ? formatDuration(r.avg) : "—"}
                                    <span className="sr-only">
                                        {`, ${r.wins} victorias, ${r.finished} de ${r.races} respuestas`}
                                    </span>
                                </span>
                            </li>
                        ))}
                    </ul>
                    <p className="mt-3 text-caption text-label-2">
                        Victorias: {rows.map((r) => `${r.model.name} ${r.wins}`).join(" · ")}
                    </p>

                    <div className="mt-8 flex items-center gap-3">
                        {confirming ? (
                            <>
                                <span className="text-footnote text-label-2">¿Borrar todas tus estadísticas?</span>
                                <button
                                    type="button"
                                    onClick={() => {
                                        reset();
                                        setConfirming(false);
                                    }}
                                    className="min-h-10 px-4 rounded-md bg-danger text-white text-footnote font-semibold transition-transform active:scale-95"
                                >
                                    Borrar
                                </button>
                                <button type="button" onClick={() => setConfirming(false)} className="min-h-10 px-4 rounded-md text-footnote font-medium hover:bg-label/5 transition-colors">
                                    Cancelar
                                </button>
                            </>
                        ) : (
                            <button
                                type="button"
                                onClick={() => setConfirming(true)}
                                className="min-h-10 -ml-3 px-3 rounded-md text-footnote font-medium text-danger hover:bg-danger/10 transition-colors"
                            >
                                Borrar estadísticas
                            </button>
                        )}
                    </div>
                </>
            )}
        </section>
    );
}

function Stat({ label, value, color, small }: { label: string; value: string; color?: string; small?: boolean }) {
    return (
        <div className="min-w-0">
            <dt className="text-caption text-label-2">{label}</dt>
            <dd className={`mt-1 font-semibold tracking-tight leading-tight ${small ? "text-[1.125rem] sm:text-[1.25rem]" : "text-[1.75rem] sm:text-[2rem]"} break-words`}>
                {color && <span className="inline-block w-2 h-2 rounded-sm mr-2 align-middle" style={{ background: color }} aria-hidden="true" />}
                {value}
            </dd>
        </div>
    );
}
