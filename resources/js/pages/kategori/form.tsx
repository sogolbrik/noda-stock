
import { useEffect } from 'react';
import { useForm } from '@inertiajs/react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';

import type { Kategori } from '@/types/kategori';

interface Props {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    kategori?: Kategori | null;
}

export default function Form({
    open,
    onOpenChange,
    kategori,
}: Props) {
    const isEdit = !!kategori;

    const form = useForm({
        nama: '',
        deskripsi: '',
    });

    // Sinkronisasi data ketika modal dibuka atau kategori berubah.
    useEffect(() => {
        if (open) {
            form.setData({
                nama: kategori?.nama ?? '',
                deskripsi: kategori?.deskripsi ?? '',
            });

            form.clearErrors();
        } else {
            form.reset();
            form.clearErrors();
        }
    }, [open, kategori?.id]);

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        const options = {
            preserveScroll: true,
            onSuccess: () => {
                form.reset();
                form.clearErrors();
                onOpenChange(false);
            },
        };

        if (kategori) {
            form.put(`/kategori/${kategori.id}`, options);
        } else {
            form.post('/kategori', options);
        }
    };

    const handleClose = () => {
        if (form.processing) return;

        form.reset();
        form.clearErrors();
        onOpenChange(false);
    };

    return (
        <Dialog
            open={open}
            onOpenChange={(value) => {
                if (!value) {
                    handleClose();
                }
            }}
        >
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle className="text-lg font-semibold">
                        {isEdit ? 'Edit Kategori' : 'Tambah Kategori'}
                    </DialogTitle>

                    <DialogDescription>
                        {isEdit
                            ? 'Perbarui informasi kategori yang sudah ada.'
                            : 'Masukkan informasi untuk membuat kategori baru.'}
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-5">
                    {/* Nama Kategori */}
                    <div className="space-y-2">
                        <Label htmlFor="nama">
                            Nama Kategori
                        </Label>

                        <Input
                            id="nama"
                            placeholder="Contoh: Elektronik"
                            value={form.data.nama}
                            onChange={(e) =>
                                form.setData('nama', e.target.value)
                            }
                            autoFocus
                        />

                        {form.errors.nama && (
                            <p className="text-sm text-destructive">
                                {form.errors.nama}
                            </p>
                        )}
                    </div>

                    {/* Deskripsi */}
                    <div className="space-y-2">
                        <Label htmlFor="deskripsi">
                            Deskripsi
                            <span className="ml-1 text-muted-foreground">
                                (Opsional)
                            </span>
                        </Label>

                        <textarea
                            id="deskripsi"
                            rows={4}
                            placeholder="Deskripsi kategori..."
                            value={form.data.deskripsi}
                            onChange={(e) =>
                                form.setData('deskripsi', e.target.value)
                            }
                            className="flex w-full resize-none rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm outline-none placeholder:text-muted-foreground focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                        />

                        {form.errors.deskripsi && (
                            <p className="text-sm text-destructive">
                                {form.errors.deskripsi}
                            </p>
                        )}
                    </div>

                    <DialogFooter className="gap-2 sm:gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleClose}
                            disabled={form.processing}
                        >
                            Batal
                        </Button>

                        <Button
                            type="submit"
                            disabled={form.processing}
                        >
                            {form.processing
                                ? 'Menyimpan...'
                                : isEdit
                                    ? 'Simpan Perubahan'
                                    : 'Tambah Kategori'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
