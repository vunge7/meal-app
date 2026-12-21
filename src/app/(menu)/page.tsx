import clsx from "clsx";
import { Suspense } from "react";
import { FaWhatsapp } from "react-icons/fa";

import { restaurant } from "@/src/config/restaurant";
import { MealsMenu } from "@/src/features/meals/components/MealsMenu/MealsMenu";
import { OpenStatus } from "@/src/features/meals/components/OpenStatus/OpenStatus";

// Enquanto o menu carrega: a pesquisa, a barra das categorias e linhas com a forma dos pratos
const MenuSkeleton = () => {
  return (
    <div
      aria-label="A carregar o menu"
      className="mt-6 animate-pulse motion-reduce:animate-none"
    >
      <div className="h-12 rounded-full bg-surface" />
      <div className="mt-3 flex gap-2 py-2.5">
        {[0, 1, 2].map((chip) => (
          <div key={chip} className="h-11 w-28 shrink-0 rounded-full bg-surface" />
        ))}
      </div>
      <div className="mt-8 h-9 w-48 rounded bg-surface" />
      {[0, 1, 2].map((row) => (
        <div key={row} className="flex items-center gap-4 py-5 border-b border-line/70">
          <div className="m-1.5 size-34 shrink-0 rounded-full bg-surface sm:size-40" />
          <div className="flex-1">
            <div className="h-5 w-full rounded bg-surface" />
            <div className="mt-1.5 h-5 w-2/3 rounded bg-surface" />
            <div className="mt-4 h-7 w-24 rounded bg-surface" />
          </div>
        </div>
      ))}
    </div>
  );
};

// O menu é a página inicial: é para aqui que aponta o QR code das mesas
export default function PageMenu() {
  return (
    <div className="pt-8 pb-20 sm:pt-12">
      <h1 className="font-display text-5xl text-text sm:text-6xl">Menu</h1>

      <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2">
        <OpenStatus />
        <a
          href={restaurant.whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className={clsx(
            "inline-flex items-center gap-1.5",
            "text-sm font-bold text-primary-ink",
            "hover:underline",
          )}>
          <FaWhatsapp aria-hidden size={16} />
          Falar pelo WhatsApp
        </a>
      </div>

      <Suspense fallback={<MenuSkeleton />}>
        <MealsMenu />
      </Suspense>
    </div>
  );
}
