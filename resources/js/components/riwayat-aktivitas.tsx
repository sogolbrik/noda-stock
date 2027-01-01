import { Ban, CheckCircle2, History } from 'lucide-react';

export interface Audit {
    id: number;
    aksi: string;
    alasan: string | null;
    created_at: string;
    pengguna: { id: number; name: string };
}

const formatTanggalWaktu = (value: string) =>
    new Intl.DateTimeFormat('id-ID', { dateStyle: 'long', timeStyle: 'short' }).format(new Date(value));

const labelAksi: Record<string, string> = {
    dibuat: 'Transaksi dibuat',
    dibatalkan: 'Transaksi dibatalkan',
};

export default function RiwayatAktivitas({ riwayat }: { riwayat: Audit[] }) {
    return (
        <div className="overflow-hidden rounded-xl border bg-background">
            <div className="flex items-center gap-3 border-b px-5 py-4">
                <div className="rounded-lg border p-2 text-muted-foreground">
                    <History className="size-5" />
                </div>

                <div>
                    <h2 className="font-semibold">Riwayat Aktivitas</h2>
                    <p className="text-sm text-muted-foreground">Catatan aktivitas transaksi.</p>
                </div>
            </div>

            <div className="space-y-0 p-5">
                {riwayat.length > 0 ? (
                    riwayat.map((audit, index) => (
                        <div key={audit.id} className="relative flex gap-4 pb-6 last:pb-0">
                            <div className="relative flex flex-col items-center">
                                <div className="z-10 flex size-9 shrink-0 items-center justify-center rounded-full border bg-background">
                                    {audit.aksi === 'dibatalkan' ? <Ban className="size-4 text-destructive" /> : <CheckCircle2 className="size-4 text-emerald-600" />}
                                </div>

                                {index !== riwayat.length - 1 && <div className="absolute top-9 h-full w-px bg-border" />}
                            </div>

                            <div className="min-w-0 flex-1">
                                <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-center">
                                    <p className="font-medium">{labelAksi[audit.aksi] ?? audit.aksi}</p>
                                    <span className="text-xs text-muted-foreground">{formatTanggalWaktu(audit.created_at)}</span>
                                </div>

                                <p className="mt-1 text-sm text-muted-foreground">Oleh {audit.pengguna.name}</p>

                                {audit.alasan && (
                                    <div className="mt-3 rounded-lg border bg-muted/30 p-3">
                                        <p className="text-xs font-medium text-muted-foreground">Alasan Pembatalan</p>
                                        <p className="mt-1 whitespace-pre-wrap text-sm">{audit.alasan}</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))
                ) : (
                    <p className="py-6 text-center text-sm text-muted-foreground">Belum ada riwayat aktivitas.</p>
                )}
            </div>
        </div>
    );
}
