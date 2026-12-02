/** Foto de perfil, o iniciales sobre un degradado si no hay foto. */
export default function Avatar({ name, picture, size = 40 }: { name: string; picture: string | null; size?: number }) {
    const initials = name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase() ?? "")
        .join("");

    return (
        <span
            className="relative shrink-0 grid place-items-center rounded-full overflow-hidden bg-label/[0.08] text-label-2 font-semibold ring-1 ring-label/[0.08] select-none"
            style={{ width: size, height: size, fontSize: size * 0.38 }}
            aria-hidden="true"
        >
            {picture ? (
                <img src={picture} alt="" className="absolute inset-0 w-full h-full object-cover" />
            ) : initials ? (
                initials
            ) : (
                <svg viewBox="0 0 24 24" className="w-1/2 h-1/2 fill-current">
                    <path d="M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9Zm0 2c-4.4 0-8 2.4-8 5.4V21h16v-1.6C20 16.4 16.4 14 12 14Z" />
                </svg>
            )}
        </span>
    );
}
