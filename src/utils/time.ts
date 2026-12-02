import { useEffect, useState } from "react";

const secondsFormat = new Intl.NumberFormat("es-ES", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

/** 1234 -> "1,2 s" */
export function formatDuration(ms: number): string {
    return `${secondsFormat.format(ms / 1000)} s`;
}

/** Devuelve performance.now() actualizado cada `interval` ms mientras `active` sea true. */
export function useNow(active: boolean, interval = 100): number {
    const [now, setNow] = useState(() => performance.now());
    useEffect(() => {
        if (!active) return;
        setNow(performance.now());
        const id = setInterval(() => setNow(performance.now()), interval);
        return () => clearInterval(id);
    }, [active, interval]);
    return now;
}
