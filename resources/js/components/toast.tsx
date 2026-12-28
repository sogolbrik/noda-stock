import { useCallback, useEffect, useState } from 'react';
import { usePage } from '@inertiajs/react';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';

type ToastType = 'success' | 'error' | 'warning' | 'info';

interface FlashProps {
    id: string;
    success?: string | null;
    error?: string | null;
    warning?: string | null;
    info?: string | null;
}

interface ToastData {
    id: string;
    type: ToastType;
    message: string;
}

const SHOW_MS = 2500; // lama toast tampil
const ANIMATION_MS = 350; // lama animasi masuk dan keluar

const toastConfig = {
    success: {
        title: 'Berhasil',
        icon: CheckCircle2,
        iconStyle: 'bg-emerald-500/10 text-emerald-500',
    },
    error: {
        title: 'Terjadi Kesalahan',
        icon: XCircle,
        iconStyle: 'bg-red-500/10 text-red-500',
    },
    warning: {
        title: 'Peringatan',
        icon: AlertTriangle,
        iconStyle: 'bg-amber-500/10 text-amber-500',
    },
    info: {
        title: 'Informasi',
        icon: Info,
        iconStyle: 'bg-blue-500/10 text-blue-500',
    },
};

const types: ToastType[] = ['success', 'error', 'warning', 'info'];

export default function Toast() {
    const { flash } = usePage<{ flash: FlashProps }>().props;
    const [toast, setToast] = useState<ToastData | null>(null);

    useEffect(() => {
        const type = types.find((item) => flash?.[item]);

        // Tanpa pesan baru, toast yang sedang tampil dibiarkan selesai.
        if (!type) return;

        setToast({ id: flash.id, type, message: flash[type]! });
    }, [flash?.id]);

    const removeToast = useCallback(() => setToast(null), []);

    if (!toast) return null;

    // key membuat setiap pesan baru punya animasi dan timer sendiri.
    return <ToastItem key={toast.id} toast={toast} onRemove={removeToast} />;
}

function ToastItem({
    toast,
    onRemove,
}: {
    toast: ToastData;
    onRemove: () => void;
}) {
    const [entered, setEntered] = useState(false);
    const [closing, setClosing] = useState(false);

    useEffect(() => {
        // Posisi awal (di luar layar) dirender dulu, baru digeser masuk.
        const enterTimer = setTimeout(() => setEntered(true), 30);
        const hideTimer = setTimeout(() => setClosing(true), SHOW_MS);

        return () => {
            clearTimeout(enterTimer);
            clearTimeout(hideTimer);
        };
    }, []);

    useEffect(() => {
        if (!closing) return;

        // Elemen baru dihapus setelah animasi keluar selesai.
        const removeTimer = setTimeout(onRemove, ANIMATION_MS);

        return () => clearTimeout(removeTimer);
    }, [closing, onRemove]);

    const visible = entered && !closing;
    const { title, icon: Icon, iconStyle } = toastConfig[toast.type];

    return (
        <div className="pointer-events-none fixed right-4 top-4 z-100 w-[calc(100%-2rem)] max-w-sm">
            <div
                role={toast.type === 'error' ? 'alert' : 'status'}
                className="pointer-events-auto flex items-start gap-3 rounded-xl border bg-background p-4 text-foreground shadow-lg shadow-black/10"
                style={{
                    transform: visible
                        ? 'translateX(0)'
                        : 'translateX(calc(100% + 2rem))',
                    transition: `transform ${ANIMATION_MS}ms ${closing ? 'ease-in' : 'ease-out'
                        }`,
                }}
            >
                <div
                    className={`flex size-9 shrink-0 items-center justify-center rounded-full ${iconStyle}`}
                >
                    <Icon className="size-5" />
                </div>

                <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold">{title}</p>
                    <p className="mt-0.5 wrap-break-word text-sm text-muted-foreground">
                        {toast.message}
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => setClosing(true)}
                    aria-label="Tutup notifikasi"
                    className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                    <X className="size-4" />
                </button>
            </div>
        </div>
    );
}