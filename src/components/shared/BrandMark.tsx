import clsx from "clsx";
import Image from "next/image";

import logo from "@/public/images/logo.png";

// Recorta o anel "MJ" do logo (o ficheiro tem muita margem à volta)
export const BrandMark = ({ size = 44, className }: { size?: number; className?: string }) => {
    return (
        <span
            style={{ width: size, height: size }}
            className={clsx(
                "relative inline-block shrink-0 overflow-hidden",
                "rounded-full",
                // O monograma é branco: fica sempre sobre o azul da marca (também no tema claro)
                "bg-brand",
                className,
            )}>
            <Image
                src={logo}
                alt=""
                fill
                sizes={`${size * 3}px`}
                className="object-cover scale-[2.7]"
                priority
            />
        </span>
    );
};
