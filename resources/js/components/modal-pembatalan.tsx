import { useEffect, useState } from 'react';
import { useForm } from '@inertiajs/react';
import { AlertTriangle, LoaderCircle, X } from 'lucide-react';

import { Button } from '@/components/ui/button';

interface Props {
    open: boolean;
    onClose: () => void;
    kodeTransaksi: string;
    url: string;
    judul?: string;
    deskripsi?: string;
}

export default function ModalPembatalan({
    open,
    onClose,
    kodeTransaksi,
    url,
    judul = 'Batalkan Transaksi',
    deskripsi = 'Transaksi yang dibatalkan tidak dapat dipulihkan kembali.',
}: Props) {
    const [mounted, setMounted] = useState(false);
    const [visible, setVisible] = useState(false);

    const {
        data,
        setData,
        post,
        processing,
        errors,
        reset,
    } = useForm({
        alasan: '',
    });

    // Animasi ketika modal dibuka dan ditutup.
    useEffect(() => {
        let frame1: number;
        let frame2: number;
        let timeout: ReturnType<typeof setTimeout>;

        if (open) {
            setMounted(true);

            frame1 = requestAnimationFrame(() => {
                frame2 = requestAnimationFrame(() => {
                    setVisible(true);
                });
            });
        } else {
            setVisible(false);

            timeout = setTimeout(() => {
                setMounted(false);
                reset();
            }, 250);
        }

        return () => {
            cancelAnimationFrame(frame1);
            cancelAnimationFrame(frame2);
            clearTimeout(timeout);
        };
    }, [open]);

    // Menutup modal menggunakan tombol Escape.
    useEffect(() => {
        if (!open) return;

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape' && !processing) {
                onClose();
            }
        };

        window.addEventListener('keydown', handleKeyDown);

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [open, processing, onClose]);

    const handleClose = () => {
        if (processing) return;

        onClose();
    };

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (processing) return;

        post(url, {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                onClose();
            },
        });
    };

    if (!mounted) return null;

    return (
        <div
            className={`
                fixed inset-0 z-50 flex items-center justify-center
                bg-black/50 p-4 backdrop-blur-[2px]
                transition-opacity duration-250
                ${visible ? 'opacity-100' : 'opacity-0'}
            `}
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) {
                    handleClose();
                }
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="modal-title"
                className={`
                    w-full max-w-md rounded-xl border bg-background
                    shadow-xl
                    transition-all duration-250
                    ${visible
                        ? 'translate-y-0 scale-100 opacity-100'
                        : 'translate-y-3 scale-[0.98] opacity-0'
                    }
                `}
            >
                <form onSubmit={handleSubmit}>
                    {/* Header */}
                    <div className="flex items-start justify-between border-b px-5 py-4">
                        <div className="flex items-start gap-3">
                            <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-2 text-destructive">
                                <AlertTriangle className="size-5" />
                            </div>

                            <div>
                                <h2
                                    id="modal-title"
                                    className="font-semibold"
                                >
                                    {judul}
                                </h2>

                                <p className="mt-1 text-sm text-muted-foreground">
                                    Konfirmasi pembatalan transaksi.
                                </p>
                            </div>
                        </div>

                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="size-8"
                            onClick={handleClose}
                            disabled={processing}
                        >
                            <X className="size-4" />
                        </Button>
                    </div>

                    {/* Content */}
                    <div className="space-y-4 p-5">
                        <div className="rounded-lg border bg-muted/30 p-3">
                            <p className="text-xs text-muted-foreground">
                                Kode Transaksi
                            </p>

                            <p className="mt-1 font-mono text-sm font-medium">
                                {kodeTransaksi}
                            </p>
                        </div>

                        <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-3">
                            <p className="text-sm leading-relaxed text-muted-foreground">
                                {deskripsi}
                            </p>
                        </div>

                        <div className="space-y-2">
                            <label
                                htmlFor="alasan"
                                className="text-sm font-medium"
                            >
                                Alasan Pembatalan
                                <span className="ml-1 text-destructive">
                                    *
                                </span>
                            </label>

                            <textarea
                                id="alasan"
                                rows={4}
                                value={data.alasan}
                                onChange={(event) =>
                                    setData('alasan', event.target.value)
                                }
                                placeholder="Tuliskan alasan pembatalan transaksi..."
                                disabled={processing}
                                className={`
                                    flex min-h-24 w-full rounded-md border
                                    bg-background px-3 py-2 text-sm
                                    shadow-sm placeholder:text-muted-foreground
                                    focus-visible:outline-none
                                    focus-visible:ring-1
                                    focus-visible:ring-ring
                                    disabled:cursor-not-allowed
                                    disabled:opacity-50
                                    ${errors.alasan
                                        ? 'border-destructive'
                                        : 'border-input'
                                    }
                                `}
                            />

                            {errors.alasan && (
                                <p className="text-xs text-destructive">
                                    {errors.alasan}
                                </p>
                            )}

                            <p className="text-xs text-muted-foreground">
                                Minimal 5 karakter dan maksimal 1000 karakter.
                            </p>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="flex justify-end gap-2 border-t px-5 py-4">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleClose}
                            disabled={processing}
                        >
                            Kembali
                        </Button>

                        <Button
                            type="submit"
                            variant="destructive"
                            disabled={
                                processing || data.alasan.trim().length < 5
                            }
                        >
                            {processing ? (
                                <>
                                    <LoaderCircle className="mr-2 size-4 animate-spin" />
                                    Membatalkan...
                                </>
                            ) : (
                                <>
                                    <AlertTriangle className="mr-2 size-4" />
                                    Ya, Batalkan
                                </>
                            )}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}