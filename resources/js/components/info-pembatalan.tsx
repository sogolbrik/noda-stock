import { Ban } from 'lucide-react';

interface Props {
    pesan: string;
    pembatal?: string;
    waktu: string | null;
}

export default function InfoPembatalan({ pesan, pembatal, waktu }: Props) {
    return (
        <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-5">
            <div className="flex items-start gap-3">
                <div className="rounded-lg border border-destructive/30 p-2 text-destructive">
                    <Ban className="size-5" />
                </div>

                <div className="min-w-0">
                    <h2 className="font-semibold text-destructive">Transaksi Telah Dibatalkan</h2>
                    <p className="mt-1 text-sm text-muted-foreground">{pesan}</p>

                    <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                        <div>
                            <p className="text-muted-foreground">Dibatalkan Oleh</p>
                            <p className="mt-1 font-medium">{pembatal ?? '-'}</p>
                        </div>

                        <div>
                            <p className="text-muted-foreground">Waktu Pembatalan</p>
                            <p className="mt-1 font-medium">
                                {waktu ? new Intl.DateTimeFormat('id-ID', { dateStyle: 'long', timeStyle: 'short' }).format(new Date(waktu)) : '-'}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
