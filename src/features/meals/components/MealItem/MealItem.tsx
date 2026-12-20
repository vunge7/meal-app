import clsx from "clsx";
import { MdChevronRight, MdStar } from "react-icons/md";

import { Meal } from "@/src/types/Meal";
import { formatPrice } from "@/src/utils/format";
import { mealImageUrl } from "../../images";
import { MealPhoto } from "../MealPhoto/MealPhoto";

// Uma linha do menu: nome · · · · preço, como num menu impresso
export const MealItem = ({ meal }: { meal: Meal }) => {
    const { title, description, price, badge, tag, details, imageName } = meal;
    const photo = mealImageUrl(imageName);

    return (
        <li className="group/item py-5 border-b border-line/70 last:border-b-0">
            <div className="flex items-baseline gap-3">
                <h3 className="min-w-0 font-display text-xl leading-snug text-text">
                    {title}
                </h3>
                <span
                    aria-hidden
                    className={clsx(
                        "min-w-6 flex-1",
                        "border-b-2 border-dotted border-primary-ink/45",
                    )}
                />
                <span className="whitespace-nowrap text-lg font-extrabold tabular-nums text-primary-ink">
                    {formatPrice(price)}
                </span>
            </div>

            <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                    {description && (
                        <p className="mt-1.5 max-w-[60ch] leading-relaxed text-muted">
                            {description}
                        </p>
                    )}

                    {(badge || tag) && (
                        <p className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                            {badge && (
                                <span className="inline-flex items-center gap-1 font-bold text-primary-ink">
                                    <MdStar aria-hidden size={16} />
                                    {badge}
                                </span>
                            )}
                            {tag && <span className="text-muted">{tag}</span>}
                        </p>
                    )}

                    {(details || photo) && (
                        <details className="group mt-3">
                            <summary className={clsx(
                                "inline-flex items-center gap-1",
                                "cursor-pointer list-none [&::-webkit-details-marker]:hidden",
                                "text-sm font-bold text-text/80",
                                "transition-colors hover:text-primary-ink",
                            )}>
                                <MdChevronRight
                                    aria-hidden
                                    size={18}
                                    className="transition-transform motion-reduce:transition-none group-open:rotate-90"
                                />
                                {details ? 'Ingredientes e detalhes' : 'Ver fotografia'}
                            </summary>
                            {details && (
                                <p className="mt-2 ml-6 max-w-[60ch] whitespace-pre-line text-sm leading-relaxed text-muted">
                                    {details}
                                </p>
                            )}
                            {/* lazy: só é descarregada quando os detalhes se abrem */}
                            {photo && (
                                <MealPhoto
                                    src={photo}
                                    alt={`Fotografia de ${title}`}
                                    width={960}
                                    height={720}
                                    sizes="(min-width: 640px) 480px, 100vw"
                                    className="mt-3 aspect-[4/3] w-full max-w-[480px] rounded-lg bg-surface object-cover"
                                    fallback={<p className="mt-2 ml-6 text-sm text-muted">Fotografia indisponível.</p>}
                                />
                            )}
                        </details>
                    )}
                </div>

                {/* À direita, por baixo do preço: os preços ficam alinhados com ou sem fotografia */}
                {photo && (
                    <MealPhoto
                        src={photo}
                        alt=""
                        width={88}
                        height={88}
                        className={clsx(
                            "mt-2.5 size-[88px] shrink-0",
                            "rounded-lg",
                            "bg-surface object-cover",
                            // Com os detalhes abertos, a fotografia grande fica com a largura toda
                            "group-has-[details[open]]/item:hidden",
                        )}
                    />
                )}
            </div>
        </li>
    );
};
