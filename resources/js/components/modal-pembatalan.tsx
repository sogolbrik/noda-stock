import { useForm } from '@inertiajs/react';
import { Ban } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';

interface Props {
    open: boolean;
    onClose: () => void;
    kodeTransaksi: string;
    url: string;
    judul: string;
    deskripsi: string;
}

export default function ModalPembatalan({ open, onClose, kodeTransaksi, url, judul, deskripsi }: Props) {
    const { data, setData, post, processing, errors, reset, clearErrors } = useForm({ alasan: '' });

    const tutup = () => {
        reset();
        clearErrors();
        onClose();
    };

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (processing) return;

        post(url, { preserveScroll: true, onSuccess: tutup });
    };

    return (
        <Dialog open={open} onOpenChange={(value) => !value && !processing && tutup()}>
            <DialogContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <DialogHeader>
                        <DialogTitle>{judul}</DialogTitle>
                        <DialogDescription>{deskripsi}</DialogDescription>
                    </DialogHeader>

                    <p className="font-mono text-sm font-medium">{kodeTransaksi}</p>

                    <div className="space-y-2">
                        <label htmlFor="alasan" className="text-sm font-medium">Alasan Pembatalan</label>

                        <textarea
                            id="alasan"
                            rows={4}
                            value={data.alasan}
                            onChange={(e) => setData('alasan', e.target.value)}
                            placeholder="Minimal 5 karakter..."
                            className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                        />

                        {errors.alasan && <p className="text-xs text-destructive">{errors.alasan}</p>}
                    </div>

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={tutup} disabled={processing}>Kembali</Button>

                        <Button type="submit" variant="destructive" disabled={processing}>
                            <Ban className="mr-2 size-4" />
                            {processing ? 'Membatalkan...' : 'Batalkan Transaksi'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
