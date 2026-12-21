import clsx from "clsx";

import { MealPhoto } from "../MealPhoto/MealPhoto";

type MealPlateProps = {
    src: string;
    // menu: o tamanho do menu; thumb: miniatura das tabelas da gestão
    size?: 'menu' | 'thumb';
    className?: string;
};

// A fotografia do prato vista de cima, num prato redondo com o anel dourado do logo.
// Se o ficheiro já não existir, fica o prato vazio (bg-surface) e a linha não muda de forma.
export const MealPlate = ({ src, size = 'menu', className }: MealPlateProps) => {
    const thumb = size === 'thumb';

    return (
        <span className={clsx(
            "relative block shrink-0",
            "rounded-full ring-2 ring-primary ring-offset-background",
            "bg-surface",
            thumb ? [
                "size-12",
                "ring-offset-2",
            ] : [
                "size-34 sm:size-40",
                "ring-offset-4",
                "shadow-[0_16px_24px_-12px_rgb(0_0_0/0.8)] light:shadow-[0_16px_24px_-12px_rgb(13_20_48/0.35)]",
            ],
            className,
        )}>
            <MealPhoto
                src={src}
                alt=""
                fill
                sizes={thumb ? "48px" : "(min-width: 640px) 160px, 136px"}
                className="rounded-full object-cover"
            />
        </span>
    );
};
