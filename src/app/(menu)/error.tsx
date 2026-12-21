'use client' // Error boundaries têm de ser Client Components

import clsx from "clsx";
import { useEffect } from 'react';

// Tratamento de erro
export default function MealsError({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div role="alert" className="max-w-md py-24">
      <p className="font-display text-2xl text-text">Não foi possível carregar o menu.</p>
      <p className="mt-2 text-muted">
        O servidor do menu não respondeu. Verifique a ligação à rede e tente outra vez.
      </p>
      <button
        onClick={() => unstable_retry()}
        className={clsx(
          "mt-6 px-5 py-2.5",
          "rounded-full",
          "bg-primary",
          "text-sm font-bold text-primary-contrast",
        )}
      >
        Tentar novamente
      </button>
    </div>
  );
}
