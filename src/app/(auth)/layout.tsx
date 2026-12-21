import clsx from "clsx";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className={clsx(
            "w-full max-w-md",
            "mx-auto py-20 sm:py-28",
        )}>
            {children}
        </div>
    );
}
