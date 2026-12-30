
import { useEffect, useState } from 'react';
import { useForm } from '@inertiajs/react';
import { AlertTriangle, Ban, X } from 'lucide-react';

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
    deskripsi = 'Pembatalan akan membalik perubahan stok dari transaksi ini. Tindakan ini tidak dapat dibatalkan kembali.',
}: Props) {
    const [mounted, setMounted] = useState(open);
    const [visible, setVisible] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({ reason: '' });

    useEffect(() => {
        let timer: ReturnType<typeof setTimeout>;

        if (open) {
            setMounted(true);
            requestAnimationFrame(() => setVisible(true));
        } else {
            setVisible(false);
            timer = setTimeout(() => setMounted(false), 200);
        }

        return () => clearTimeout(timer);
    }, [open]);

    useEffect(() => {
        if (!mounted || !open) return;

        const handleEscape = (event: KeyboardEvent) => {
            if (event.key === 'Escape' && !processing) close();
        };

        window.addEventListener('keydown', handleEscape);
        return () => window.removeEventListener('keydown', handleEscape);
    }, [mounted, open, processing]);

    const close = () => {
        if (processing) return;
        reset();
        onClose();
    };

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (processing || data.reason.trim().length < 5) return;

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
            className={`fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 transition-opacity duration-200 ${visible ? 'opacity-100' : 'opacity-0'}`}
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) close();
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="modal-pembatalan-title"
                className={`w-full max-w-md rounded-xl border bg-background shadow-xl transition-all duration-200 ease-out ${visible ? 'translate-y-0 scale-100 opacity-100' : 'translate-y-2 scale-95 opacity-0'}`}
            >
                <div className="flex items-start justify-between border-b p-5">
                    <div className="flex items-start gap-3">
                        <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-2 text-destructive">
                            <AlertTriangle className="size-5" />
                        </div>
                        <div>
                            <h2 id="modal-pembatalan-title" className="font-semibold">{judul}</h2>
                            <p className="mt-1 font-mono text-sm text-muted-foreground">{kodeTransaksi}</p>
                        </div>
                    </div>
                    <Button type="button" variant="ghost" size="icon" className="size-8" disabled={processing} onClick={close}>
                        <X className="size-4" />
                    </Button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="space-y-4 p-5">
                        <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-3">
                            <p className="text-sm text-destructive">{deskripsi}</p>
                        </div>

                        <div className="space-y-2">
                            <label htmlFor="alasan-pembatalan" className="text-sm font-medium">
                                Alasan Pembatalan <span className="text-destructive">*</span>
                            </label>
                            <textarea
                                id="alasan-pembatalan"
                                rows={4}
                                autoFocus
                                placeholder="Tuliskan alasan pembatalan transaksi..."
                                value={data.reason}
                                onChange={(event) => setData('reason', event.target.value)}
                                className="flex min-h-24 w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                            />
                            {errors.reason && <p className="text-xs text-destructive">{errors.reason}</p>}
                        </div>
                    </div>

                    <div className="flex justify-end gap-2 border-t p-5">
                        <Button type="button" variant="outline" disabled={processing} onClick={close}>Tutup</Button>
                        <Button type="submit" variant="destructive" disabled={processing || data.reason.trim().length < 5}>
                            <Ban className="mr-2 size-4" />
                            {processing ? 'Memproses...' : 'Ya, Batalkan Transaksi'}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}
