import clsx from "clsx";
import { Suspense } from "react";

import { AdminGate } from "@/src/features/admin/components/AdminGate";
import { AdminTabs } from "@/src/features/admin/components/AdminTabs";
import { AdminToolbar } from "@/src/features/admin/components/AdminToolbar";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className={clsx(
            "w-full",
            "pt-10 pb-20 sm:pt-14",
        )}>
            <div className={clsx(
                "flex flex-wrap items-end justify-between gap-4",
                "mb-8",
            )}>
                <h1 className="font-display text-5xl text-text">Gestão do menu</h1>

                <Suspense fallback={<div className="h-10" />}>
                    <AdminToolbar />
                </Suspense>
            </div>

            <AdminTabs />

            <Suspense
                fallback={
                    <div className="h-96 rounded-2xl bg-surface animate-pulse motion-reduce:animate-none" />
                }
            >
                <AdminGate>{children}</AdminGate>
            </Suspense>
        </div>
    );
}
