import clsx from "clsx";
import { MdChevronRight, MdStar } from "react-icons/md";

import { AddToOrder } from "@/src/features/order/AddToOrder";
import { Meal } from "@/src/types/Meal";
import { formatAmount } from "@/src/utils/format";
import { mealImageUrl } from "../../images";
import { MealPhoto } from "../MealPhoto/MealPhoto";
import { MealPlate } from "../MealPlate/MealPlate";
import { MealSheet } from "../MealSheet/MealSheet";
import { SearchableMeal } from "../MenuSearch/MenuSearch";

const MealTags = ({ badge, tag, className }: Pick<Meal, 'badge' | 'tag'> & { className?: string }) => {
    if (!badge && !tag) return null;

    return (
        <p className={clsx("flex flex-wrap items-center gap-x-4 gap-y-1 text-sm", className)}>
            {badge && (
                <span className="inline-flex items-center gap-1 font-bold text-primary-ink">
                    <MdStar aria-hidden size={16} />
                    {badge}
                </span>
            )}
            {tag && <span className="text-muted">{tag}</span>}
        </p>
    );
};

// Muitos pratos têm como descrição o próprio nome: nesse caso não se repete
const extraDescription = ({ title, description }: Pick<Meal, 'title' | 'description'>) =>
    description && description.trim().toLowerCase() !== title.trim().toLowerCase() ? description : null;

// O valor em grande e a moeda pequena: é o preço que o olho procura
const Price = ({ price, className }: { price: Meal['price']; className?: string }) => {
    return (
        <span className={clsx("whitespace-nowrap font-extrabold tabular-nums text-primary-ink", className)}>
            {formatAmount(price)}
            {Number.isFinite(Number(price)) && <span className="ml-1 text-[0.55em] font-bold">Kz</span>}
        </span>
    );
};

// Com fotografia: o prato redondo à esquerda e o texto ao lado, como nas cartas fotografadas.
// O prato e o preço mandam; o nome é mais pequeno e a descrição só aparece se acrescentar algo.
const PhotoRow = ({ meal, photo }: { meal: Meal; photo: string }) => {
    const { title, price, badge, tag } = meal;
    const description = extraDescription(meal);

    return (
        <div className="flex items-center gap-4">
            {/* m-1.5: o anel e o espaço à volta ficam fora da caixa e não podem tocar na margem */}
            <MealPlate src={photo} className="m-1.5" />
            <div className="min-w-0 flex-1">
                <h3 className="line-clamp-3 font-display text-lg leading-snug text-text">{title}</h3>
                {description && (
                    <p className="mt-1 line-clamp-2 text-sm leading-normal text-muted">
                        {description}
                    </p>
                )}
                <MealTags badge={badge} tag={tag} className="mt-1.5" />
                <div className="mt-2.5 flex items-center justify-between gap-3">
                    <Price price={price} className="text-[1.75rem] leading-none" />
                    <AddToOrder mealId={meal.id} title={title} />
                </div>
            </div>
        </div>
    );
};

// Sem fotografia: nome · · · · preço, como num menu impresso
const TextRow = ({ meal }: { meal: Meal }) => {
    const { title, description, price, badge, tag, details } = meal;

    return (
        <div className="flex items-start gap-3">
            <div className="min-w-0 flex-1">
                <div className="flex items-baseline gap-3">
                    <h3 className="min-w-0 font-display text-xl leading-snug text-text">{title}</h3>
                    <span
                        aria-hidden
                        className={clsx(
                            "min-w-6 flex-1",
                            "border-b-2 border-dotted border-primary-ink/45",
                        )}
                    />
                    <Price price={price} className="text-xl" />
                </div>
                {description && (
                    <p className="mt-1.5 max-w-[60ch] text-[0.9375rem] leading-normal text-muted">
                        {description}
                    </p>
                )}
                <MealTags badge={badge} tag={tag} className="mt-2" />
                {/* Só indica que a linha abre a ficha; o botão está no MealSheet */}
                {details && (
                    <p aria-hidden className="mt-2 inline-flex items-center gap-0.5 text-sm font-bold text-text/80">
                        Ingredientes e detalhes
                        <MdChevronRight size={18} />
                    </p>
                )}
            </div>
            <AddToOrder mealId={meal.id} title={title} />
        </div>
    );
};

// Conteúdo da ficha que abre ao tocar no prato
const MealDetails = ({ meal, photo }: { meal: Meal; photo: string | null }) => {
    const { title, price, badge, tag, details } = meal;
    const description = extraDescription(meal);

    return (
        <div className="px-5 pb-8">
            {/* Lazy: o <dialog> fechado não é mostrado, por isso a fotografia só descarrega ao abrir */}
            {photo && (
                <MealPhoto
                    src={photo}
                    alt={`Fotografia de ${title}`}
                    width={960}
                    height={720}
                    sizes="(min-width: 640px) 512px, 100vw"
                    className="aspect-4/3 w-full rounded-xl bg-background object-cover"
                    fallback={<p className="text-sm text-muted">Fotografia indisponível.</p>}
                />
            )}

            <div className={clsx("flex items-baseline justify-between gap-4", photo && "mt-5")}>
                <h2 className="font-display text-2xl leading-tight text-text">{title}</h2>
                <Price price={price} className="text-3xl leading-none" />
            </div>
            {description && <p className="mt-2 leading-relaxed text-muted">{description}</p>}
            <MealTags badge={badge} tag={tag} className="mt-3" />

            {details && (
                <>
                    <h3 className="mt-6 text-sm font-bold text-text">Ingredientes e detalhes</h3>
                    <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-muted">{details}</p>
                </>
            )}

            <AddToOrder mealId={meal.id} title={title} full className="mt-7" />
        </div>
    );
};

export const MealItem = ({ meal }: { meal: Meal }) => {
    const photo = mealImageUrl(meal.imageName);

    return (
        <SearchableMeal title={meal.title} className="relative py-5 border-b border-line/70">
            {photo ? <PhotoRow meal={meal} photo={photo} /> : <TextRow meal={meal} />}

            {(photo || meal.details) && (
                <MealSheet title={meal.title}>
                    <MealDetails meal={meal} photo={photo} />
                </MealSheet>
            )}
        </SearchableMeal>
    );
};
