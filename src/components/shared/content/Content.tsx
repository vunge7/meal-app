import clsx from "clsx";

type ContentProps = {
    children: React.ReactNode;
    className?: string;
};

export const Content = ({ children, className = "" }: ContentProps) => {
    return (
        <main className={clsx(
            "flex-1",
            "w-full max-w-[1200px]",
            "mx-auto px-4 sm:px-6",
            className,
        )}>
            {children}
        </main>
    );
};
