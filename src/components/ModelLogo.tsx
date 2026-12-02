import { CSSProperties } from "react";
import { Model } from "../types";

const sizes = {
    xs: "w-5 h-5",
    sm: "w-6 h-6",
    md: "w-9 h-9",
};

/**
 * Logo del modelo sin recuadro, directamente sobre el fondo.
 * - Los logos monocromos (`iconMono`) se usan como máscara y toman el color del texto:
 *   negros en el tema claro y blancos en el oscuro.
 * - Si hay una variante para el tema oscuro (`iconDark`), el navegador la elige solo.
 */
export default function ModelLogo({ model, size = "md" }: { model: Model; size?: keyof typeof sizes }) {
    const box = `shrink-0 ${sizes[size]}`;

    if (model.iconMono) {
        const url = `url(/${model.icon})`;
        const mask: CSSProperties = {
            WebkitMaskImage: url,
            maskImage: url,
            WebkitMaskRepeat: "no-repeat",
            maskRepeat: "no-repeat",
            WebkitMaskPosition: "center",
            maskPosition: "center",
            WebkitMaskSize: "contain",
            maskSize: "contain",
        };
        return <span className={`${box} block bg-label`} style={mask} aria-hidden="true" />;
    }

    return (
        <picture className={`${box} block`}>
            {model.iconDark && <source srcSet={`/${model.iconDark}`} media="(prefers-color-scheme: dark)" />}
            <img src={`/${model.icon}`} alt="" className="w-full h-full object-contain" />
        </picture>
    );
}
