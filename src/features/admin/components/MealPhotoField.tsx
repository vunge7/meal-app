'use client'

import clsx from "clsx";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { MdError, MdOutlineAddAPhoto } from "react-icons/md";

import { imageContentType, MAX_IMAGE_SIZE, MAX_SOURCE_IMAGE_SIZE } from "@/src/features/meals/images";
import { MealPlate } from "@/src/features/meals/components/MealPlate/MealPlate";
import { compressImage } from "../compressImage";
import { secondaryButtonClassName } from "./FormControls";

type PickedPhoto = { url: string; name: string; size: number };

type MealPhotoFieldProps = {
    id: string;
    // Fotografia que o prato já tem (ao alterar)
    currentPhoto: string | null;
    // Após um erro, repõe a escolha de retirar a fotografia atual
    defaultRemoved?: boolean;
};

// O formato segue as regras da Server Action; o tamanho só conta depois de a fotografia ser reduzida
const sourceProblem = (file: File) => {
    if (!imageContentType(file.name)) return 'A imagem tem de ser JPG, PNG ou WebP.';
    if (file.size > MAX_SOURCE_IMAGE_SIZE) return 'A imagem não pode ter mais de 20MB.';
    return null;
};

const PREPARING = 'A fotografia ainda está a ser preparada.';

const formatFileSize = (bytes: number) =>
    bytes < 1024 * 1024
        ? `${Math.max(1, Math.round(bytes / 1024))} KB`
        : `${(bytes / 1024 / 1024).toLocaleString('pt-PT', { maximumFractionDigits: 1 })} MB`;

// Escolha da fotografia com pré-visualização: mostra-a já no prato redondo, do tamanho do menu
export const MealPhotoField = ({ id, currentPhoto, defaultRemoved = false }: MealPhotoFieldProps) => {
    const inputRef = useRef<HTMLInputElement>(null);
    const [picked, setPicked] = useState<PickedPhoto | null>(null);
    const [removed, setRemoved] = useState(defaultRemoved);
    const [error, setError] = useState<string | null>(null);
    const [dragging, setDragging] = useState(false);
    const [preparing, setPreparing] = useState(false);
    // Conta as escolhas: a redução de uma fotografia já trocada por outra é ignorada
    const choiceRef = useRef(0);

    // Liberta o URL temporário quando a fotografia escolhida muda ou o campo desaparece
    useEffect(() => {
        if (!picked) return;
        return () => URL.revokeObjectURL(picked.url);
    }, [picked]);

    // O React limpa o formulário depois de cada envio: a pré-visualização acompanha o input
    const onReset = useEffectEvent(() => {
        choiceRef.current++;
        inputRef.current?.setCustomValidity('');
        setPreparing(false);
        setPicked(null);
        setError(null);
        setRemoved(defaultRemoved);
    });

    useEffect(() => {
        const form = inputRef.current?.form;
        if (!form) return;
        form.addEventListener('reset', onReset);
        return () => form.removeEventListener('reset', onReset);
    }, []);

    // Põe no input o ficheiro que vai no formulário (ou nenhum)
    const setInputFile = (file: File | null) => {
        const input = inputRef.current;
        if (!input) return;
        const transfer = new DataTransfer();
        if (file) transfer.items.add(file);
        input.files = transfer.files;
        input.setCustomValidity('');
    };

    const reject = (problem: string) => {
        setInputFile(null);
        setPicked(null);
        setError(problem);
    };

    const choose = async (file: File | undefined) => {
        const choice = ++choiceRef.current;
        setPreparing(false);
        if (!file) {
            setInputFile(null);
            setPicked(null);
            return;
        }

        const problem = sourceProblem(file);
        if (problem) {
            reject(problem);
            return;
        }

        setError(null);
        setPreparing(true);
        // Enquanto reduz, o formulário não envia o original (pesado) que está no input
        inputRef.current?.setCustomValidity(PREPARING);
        // Sem suporte no browser, segue o original, se couber no limite
        const photo = await compressImage(file).catch(() => file);
        if (choice !== choiceRef.current) return;

        setPreparing(false);
        if (photo.size > MAX_IMAGE_SIZE) {
            reject('A imagem não pode ter mais de 5MB.');
            return;
        }

        setInputFile(photo);
        setRemoved(false);
        setPicked({ url: URL.createObjectURL(photo), name: file.name, size: photo.size });
    };

    const discard = () => {
        choiceRef.current++;
        setPreparing(false);
        setInputFile(null);
        setPicked(null);
        setError(null);
    };

    const openPicker = () => inputRef.current?.click();

    const onDrop = (event: React.DragEvent) => {
        event.preventDefault();
        setDragging(false);

        // Só um ficheiro vai no formulário, como na escolha normal
        const file = event.dataTransfer.files[0];
        if (file) choose(file);
    };

    const photo = picked?.url ?? (removed ? null : currentPhoto);

    return (
        <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
            {/* Fica fora da ordem do Tab: os botões ao lado são o caminho pelo teclado */}
            <input
                ref={inputRef}
                id={id}
                name="image"
                type="file"
                accept=".jpg,.jpeg,.png,.webp"
                tabIndex={-1}
                onChange={(event) => choose(event.target.files?.[0])}
                className="sr-only"
            />
            {removed && <input type="hidden" name="removeImage" value="on" />}

            {/* O prato é também onde se clica ou se larga a fotografia */}
            <div
                aria-hidden
                onClick={openPicker}
                onDragOver={(event) => {
                    event.preventDefault();
                    setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={onDrop}
                className="cursor-pointer rounded-full">
                {photo ? (
                    // key: um ficheiro novo volta a tentar mostrar a imagem
                    <MealPlate key={photo} src={photo} className="m-1.5" />
                ) : (
                    <span className={clsx(
                        "m-1.5 flex items-center justify-center",
                        "size-34 sm:size-40",
                        "rounded-full border-2 border-dashed",
                        "transition-colors motion-reduce:transition-none",
                        dragging
                            ? "border-primary-ink bg-primary/10 text-primary-ink"
                            : "border-line bg-background text-muted hover:border-primary-ink hover:text-primary-ink",
                    )}>
                        <MdOutlineAddAPhoto size={34} />
                    </span>
                )}
            </div>

            <div className="flex min-w-0 flex-1 basis-56 flex-col gap-3">
                <div aria-live="polite" className="text-sm">
                    {preparing ? (
                        <p className="text-muted">A preparar a fotografia...</p>
                    ) : picked ? (
                        <>
                            <p className="truncate font-bold text-text">{picked.name}</p>
                            <p className="text-muted">
                                {formatFileSize(picked.size)} depois de reduzida, ainda por guardar
                            </p>
                        </>
                    ) : photo ? (
                        <p className="text-muted">Fotografia atual, como aparece no menu.</p>
                    ) : (
                        <p className="text-muted">
                            Sem fotografia, o prato aparece como uma linha de texto no menu.
                            <span className="hidden pointer-fine:inline"> Pode arrastar uma imagem para o prato.</span>
                        </p>
                    )}
                    {error && (
                        <p className="mt-1.5 inline-flex items-center gap-1.5 font-semibold text-danger">
                            <MdError aria-hidden size={18} />
                            {error}
                        </p>
                    )}
                </div>

                <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={openPicker} className={secondaryButtonClassName}>
                        {photo ? "Trocar fotografia" : "Escolher fotografia"}
                    </button>
                    {picked && (
                        <button type="button" onClick={discard} className={secondaryButtonClassName}>
                            {currentPhoto && !removed ? "Manter a atual" : "Retirar"}
                        </button>
                    )}
                    {!picked && currentPhoto && (
                        <button
                            type="button"
                            onClick={() => setRemoved(!removed)}
                            className={secondaryButtonClassName}>
                            {removed ? "Repor a atual" : "Retirar fotografia"}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};
