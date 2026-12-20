import clsx from "clsx";
import { Suspense } from "react";

import { AdminPanel } from "@/src/features/admin/components/AdminPanel";
import { AdminToolbar } from "@/src/features/admin/components/AdminToolbar";

export default function PageAdmin() {
    return (
        <div className={clsx(
            "w-full",
            "pt-10 pb-20 sm:pt-14",
        )}>
            <div className={clsx(
                "flex flex-wrap items-end justify-between gap-4",
                "mb-10",
            )}>
                <div>
                    <h1 className="font-display text-5xl text-text">Gestão do menu</h1>
                    <p className="mt-2 text-muted">Crie, altere ou elimine categorias e pratos.</p>
                </div>

                <Suspense fallback={<div className="h-10" />}>
                    <AdminToolbar />
                </Suspense>
            </div>

            <Suspense
                fallback={
                    <div className="h-96 rounded-2xl bg-surface animate-pulse motion-reduce:animate-none" />
                }
            >
                <AdminPanel />
            </Suspense>
        </div>
    );
}
