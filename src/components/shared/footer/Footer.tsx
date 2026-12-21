import clsx from "clsx";
import Link from "next/link";
import { cacheLife } from "next/cache";
import { FaFacebookF, FaWhatsapp } from "react-icons/fa";

import { restaurant } from "@/src/config/restaurant";
import { BrandMark } from "../BrandMark";

// O ano é calculado no servidor e guardado em cache (Cache Components não permite new Date() sem cache)
async function CurrentYear() {
    'use cache'
    cacheLife('days');
    return <>{new Date().getFullYear()}</>;
}

const socialClassName = clsx(
    "grid place-items-center",
    "size-10",
    "rounded-full border border-line",
    "text-muted",
    "transition-colors hover:border-primary-ink hover:text-primary-ink",
);

export const Footer = () => {
    const { hours } = restaurant;

    return (
        <footer className="w-full border-t border-line bg-surface/40">
            <div className={clsx(
                "grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr]",
                "max-w-[1200px]",
                "mx-auto px-4 py-12 sm:px-6",
                "text-sm",
            )}>
                <div>
                    <Link href="/" className="inline-flex items-center gap-3">
                        <BrandMark size={44} />
                        <span className="font-display text-xl text-text">{restaurant.name}</span>
                    </Link>
                    <p className="mt-4 max-w-[36ch] leading-relaxed text-muted">
                        {restaurant.tagline}. Pratos preparados com certificação halal.
                    </p>
                </div>

                <div className="flex flex-col gap-1">
                    <p className="font-bold text-text">Visite-nos</p>
                    <p className="max-w-[30ch] leading-relaxed text-muted">{restaurant.address}</p>
                    <p className="mt-2 text-muted">
                        {hours.days}, {hours.opens}–{hours.closes}
                    </p>
                </div>

                <div className="flex flex-col gap-1">
                    <p className="font-bold text-text">Contacto</p>
                    <a href={restaurant.phoneHref} className="text-muted hover:text-primary-ink">
                        {restaurant.phone}
                    </a>
                    <div className="mt-3 flex gap-2">
                        <a
                            href={restaurant.whatsappHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="WhatsApp"
                            className={socialClassName}>
                            <FaWhatsapp size={18} />
                        </a>
                        <a
                            href={restaurant.facebookHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="Facebook"
                            className={socialClassName}>
                            <FaFacebookF size={16} />
                        </a>
                    </div>
                </div>
            </div>

            <p className={clsx(
                "max-w-[1200px]",
                "mx-auto px-4 pb-8 sm:px-6",
                "text-xs text-muted",
            )}>
                © <CurrentYear /> {restaurant.legalName}. Todos os direitos reservados.
            </p>
        </footer>
    );
};
