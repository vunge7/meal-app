import clsx from "clsx";
import { Suspense } from "react";

import { MealsMenu } from "@/src/features/meals/components/MealsMenu/MealsMenu";
import { OpenStatus } from "@/src/features/meals/components/OpenStatus/OpenStatus";

// Enquanto o menu carrega: linhas com a forma dos pratos
const MenuSkeleton = () => {
  return (
    <div
      aria-label="A carregar o menu"
      className="mt-11 max-w-3xl animate-pulse motion-reduce:animate-none"
    >
      <div className="h-8 w-48 rounded bg-surface" />
      {[0, 1, 2, 3].map((row) => (
        <div key={row} className="py-5 border-b border-line/70">
          <div className="flex items-center gap-3">
            <div className="h-5 w-56 rounded bg-surface" />
            <div className="flex-1" />
            <div className="h-5 w-20 rounded bg-surface" />
          </div>
          <div className="mt-3 h-4 w-80 max-w-full rounded bg-surface/70" />
        </div>
      ))}
    </div>
  );
};

export default function PageMeals() {
  return (
    <div className={clsx(
      "w-full",
      "pt-10 pb-20 sm:pt-14",
    )}>
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
        <h1 className="font-display text-5xl text-text sm:text-6xl">Menu</h1>
        <OpenStatus />
      </div>

      <Suspense fallback={<MenuSkeleton />}>
        <MealsMenu />
      </Suspense>
    </div>
  );
}
