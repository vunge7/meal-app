'use client'

import clsx from "clsx";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";

import halal from '@/public/images/halal.png';
import { restaurant } from "@/src/config/restaurant";
import { BrandMark } from "../BrandMark";
import { ThemeToggle } from "./ThemeToggle";

const links = [
    { href: '/meals', label: 'Menu' },
    { href: '/admin', label: 'Gestão' },
];

export const HeaderNav = () => {
    const pathname = usePathname();

    return (
        <header className={clsx(
            "sticky top-0 z-40",
            "w-full",
            "border-b border-line",
            "bg-background/90",
            "backdrop-blur-md",
        )}>
            <nav className={clsx(
                "flex items-center justify-between gap-4",
                "w-full max-w-[1200px] h-16",
                "mx-auto px-4 sm:px-6",
            )}>
                <Link href="/" className="flex items-center gap-3">
                    <BrandMark size={40} />
                    <span className="font-display text-xl text-text">{restaurant.name}</span>
                </Link>

                <div className="flex items-center gap-1 sm:gap-2">
                    {links.map(({ href, label }) => {
                        const active = pathname.startsWith(href);
                        return (
                            <Link
                                key={href}
                                href={href}
                                aria-current={active ? 'page' : undefined}
                                className={clsx(
                                    "px-3 py-2",
                                    "rounded-full",
                                    "text-sm font-bold",
                                    "transition-colors",
                                    active
                                        ? "bg-primary text-primary-contrast"
                                        : "text-muted hover:text-text",
                                )}>
                                {label}
                            </Link>
                        );
                    })}

                    <ThemeToggle />

                    <Image
                        src={halal}
                        width={36}
                        height={36}
                        alt="Certificado halal"
                        className="ml-1 hidden rounded-full bg-white p-0.5 ring-1 ring-line sm:block"
                    />
                </div>
            </nav>
        </header>
    );
};
