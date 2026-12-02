import { create } from "zustand";

export interface ModelStats {
    races: number;      // carreras en las que participó
    wins: number;       // veces que llegó primero
    finished: number;   // respuestas correctas
    totalMs: number;    // suma de tiempos de las respuestas correctas
    totalWords: number;
}

interface StatsState {
    races: number;
    byModel: Record<string, ModelStats>;
    /** Registra el resultado de una carrera: tiempos (ms) y palabras de quien respondió; null si falló. */
    recordRace: (results: Record<string, { ms: number; words: number } | null>) => void;
    reset: () => void;
}

const KEY = "raceStats";
const empty = (): ModelStats => ({ races: 0, wins: 0, finished: 0, totalMs: 0, totalWords: 0 });

const load = (): Pick<StatsState, "races" | "byModel"> => {
    try {
        const raw = localStorage.getItem(KEY);
        if (raw) return JSON.parse(raw);
    } catch {
        // datos corruptos: se empieza de cero
    }
    return { races: 0, byModel: {} };
};

export const useStatsStore = create<StatsState>((set) => ({
    ...load(),
    recordRace: (results) =>
        set((state) => {
            const byModel = { ...state.byModel };
            const ok = Object.entries(results).filter(([, r]) => r !== null) as [string, { ms: number; words: number }][];
            const winner = ok.length > 1 ? ok.reduce((a, b) => (b[1].ms < a[1].ms ? b : a))[0] : undefined;

            for (const [id, r] of Object.entries(results)) {
                const s = { ...(byModel[id] ?? empty()) };
                s.races += 1;
                if (r) {
                    s.finished += 1;
                    s.totalMs += r.ms;
                    s.totalWords += r.words;
                }
                if (id === winner) s.wins += 1;
                byModel[id] = s;
            }
            const next = { races: state.races + 1, byModel };
            localStorage.setItem(KEY, JSON.stringify(next));
            return next;
        }),
    reset: () => {
        localStorage.removeItem(KEY);
        set({ races: 0, byModel: {} });
    },
}));
