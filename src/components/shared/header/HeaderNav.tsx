import clsx from "clsx";
import Link from "next/link";
import Image from "next/image";

import halal from '@/public/images/halal.png';
import { restaurant } from "@/src/config/restaurant";
import { BrandMark } from "../BrandMark";
import { ThemeToggle } from "./ThemeToggle";

// Sem links: o cliente chega pelo QR code da mesa e só precisa do menu; a gestão fica em /admin.
// Não é fixo, para que no telemóvel a única barra fixa seja a das categorias.
export const HeaderNav = () => {
    return (
        <header className="w-full border-b border-line">
            <nav className={clsx(
                "flex items-center justify-between gap-4",
                "w-full max-w-[1200px] h-14 sm:h-16",
                "mx-auto px-4 sm:px-6",
            )}>
                <Link href="/" className="flex min-w-0 items-center gap-3">
                    <BrandMark size={36} />
                    <span className="truncate font-display text-lg text-text sm:text-xl">{restaurant.name}</span>
                </Link>

                <div className="flex shrink-0 items-center gap-2">
                    <ThemeToggle />

                    <Image
                        src={halal}
                        width={32}
                        height={32}
                        alt="Certificado halal"
                        className="rounded-full bg-white p-0.5 ring-1 ring-line"
                    />
                </div>
            </nav>
        </header>
    );
};
