import clsx from "clsx";
import Link from "next/link";
import { FaWhatsapp } from "react-icons/fa";

import { restaurant } from "@/src/config/restaurant";
import { BrandMark } from "@/src/components/shared/BrandMark";
import { OpenStatus } from "@/src/features/meals/components/OpenStatus/OpenStatus";

const { hours } = restaurant;

export default function PageHome() {
  return (
    <div className="pt-12 pb-20 sm:pt-20">
      <section className={clsx(
        "grid items-center gap-12",
        "lg:grid-cols-[1fr_auto]",
      )}>
        <div>
          <h1 className={clsx(
            "font-display text-6xl leading-[0.95] text-text",
            "sm:text-8xl",
          )}>
            {restaurant.name}
          </h1>

          <p className="mt-6 max-w-[40ch] text-lg leading-relaxed text-muted sm:text-xl">
            Cozinha halal no Golf 2, Kilamba. Veja o menu com os preços e faça o seu pedido pelo WhatsApp.
          </p>

          <OpenStatus className="mt-6" />

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/meals"
              className={clsx(
                "px-6 py-3",
                "rounded-full",
                "bg-primary",
                "font-bold text-primary-contrast",
                "transition-colors hover:bg-primary/90",
              )}>
              Ver o menu
            </Link>
            <a
              href={restaurant.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className={clsx(
                "inline-flex items-center gap-2",
                "px-6 py-3",
                "rounded-full border border-line",
                "font-bold text-text",
                "transition-colors hover:border-primary-ink hover:text-primary-ink",
              )}>
              <FaWhatsapp aria-hidden size={18} />
              Pedir pelo WhatsApp
            </a>
          </div>
        </div>

        <div className="hidden justify-self-center lg:block">
          <BrandMark size={300} />
        </div>
      </section>

      <dl className={clsx(
        "grid gap-8 sm:grid-cols-2 lg:grid-cols-4",
        "mt-20 pt-10",
        "border-t border-line",
      )}>
        <div>
          <dt className="text-sm text-muted">Horário</dt>
          <dd className="mt-1 font-bold text-text">
            {hours.days}, {hours.opens}–{hours.closes}
          </dd>
        </div>
        <div className="lg:col-span-2">
          <dt className="text-sm text-muted">Morada</dt>
          <dd className="mt-1 font-bold text-text">{restaurant.address}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted">Telefone</dt>
          <dd className="mt-1 font-bold text-text">
            <a href={restaurant.phoneHref} className="hover:text-primary-ink">{restaurant.phone}</a>
          </dd>
        </div>
      </dl>
    </div>
  );
}
