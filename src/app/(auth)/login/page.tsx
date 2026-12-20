import clsx from "clsx";
import { Suspense } from "react";

import { safeReturnTo } from "@/src/features/auth/server/config";

type LoginProps = Pick<PageProps<'/login'>, 'searchParams'>;

// Lê o URL do pedido, por isso fica dentro de <Suspense>
async function LoginAction({ searchParams }: LoginProps) {
    const { returnTo, erro } = await searchParams;

    return (
        <>
            {erro && (
                <p role="alert" className="mt-4 text-sm text-danger">
                    Não foi possível iniciar sessão. Tente outra vez.
                </p>
            )}
            {/* <a> e não <Link>: é um route handler que sai para o Keycloak e não pode ser pré-carregado */}
            <a
                href={`/auth/login?returnTo=${encodeURIComponent(safeReturnTo(returnTo))}`}
                className={clsx(
                    "inline-block",
                    "mt-8 px-5 py-2.5",
                    "rounded-full",
                    "bg-primary",
                    "text-sm font-bold text-primary-contrast",
                    "transition-opacity hover:bg-primary/90",
                )}>
                Iniciar sessão
            </a>
        </>
    );
}

export default function PageLogin({ searchParams }: LoginProps) {
    return (
        <>
            <h1 className="font-display text-4xl text-text">Gestão do menu</h1>
            <p className="mt-2 text-muted">Inicie sessão para adicionar categorias e pratos.</p>
            <Suspense fallback={<div className="mt-8 h-10" />}>
                <LoginAction searchParams={searchParams} />
            </Suspense>
        </>
    );
}
