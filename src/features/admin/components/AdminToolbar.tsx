import clsx from "clsx";
import { MdLogout, MdRefresh } from "react-icons/md";

import { getSession } from "@/src/features/auth/server/session";
import { refreshCategories } from "@/src/features/meals/server/actions";

const buttonClassName = clsx(
    "inline-flex items-center gap-2",
    "px-4 py-2",
    "rounded-full border border-line",
    "text-sm font-bold text-text",
    "transition-colors hover:border-primary-ink hover:text-primary-ink",
);

// Server Component: depende da sessão, por isso fica dentro de <Suspense>
export async function AdminToolbar() {
    const session = await getSession();
    if (!session) return null;

    return (
        <div className="flex flex-wrap items-center gap-3">
            {session.userName && <span className="text-sm text-muted">{session.userName}</span>}

            {/* Server Action: expira a cache do menu para ver logo dados alterados diretamente na API */}
            {session.isAdmin && (
                <form action={refreshCategories}>
                    <button type="submit" className={buttonClassName}>
                        <MdRefresh aria-hidden size={18} />
                        Atualizar dados
                    </button>
                </form>
            )}

            {/* <a> e não <Link>: o pré-carregamento terminaria a sessão */}
            <a href="/auth/logout" className={buttonClassName}>
                <MdLogout aria-hidden size={18} />
                Terminar sessão
            </a>
        </div>
    );
}
