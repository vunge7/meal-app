'use client'

import Image, { type ImageProps } from "next/image";
import { useState } from "react";

type MealPhotoProps = Omit<ImageProps, 'onError' | 'ref'> & {
    // Mostrado se a imagem não existir no servidor; por omissão, nada
    fallback?: React.ReactNode;
};

// Client Component só para não mostrar uma imagem partida quando o ficheiro já não existe
export const MealPhoto = ({ fallback = null, alt, ...props }: MealPhotoProps) => {
    const [failed, setFailed] = useState(false);
    if (failed) return fallback;

    return (
        <Image
            {...props}
            alt={alt}
            onError={() => setFailed(true)}
            // O erro pode acontecer antes da hidratação, quando onError ainda não está ligado
            ref={(image) => {
                if (image?.complete && image.naturalWidth === 0 && image.currentSrc) setFailed(true);
            }}
        />
    );
};
