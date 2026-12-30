import { useEffect, useState } from 'react';
import { useForm } from '@inertiajs/react';
import { X } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface Supplier {
    id: number;
    nama: string;
    perusahaan: string | null;
    email: string | null;
    telepon: string | null;
    alamat: string | null;
}

interface Props {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    supplier: Supplier | null;
}

interface SupplierFormData {
    nama: string;
    perusahaan: string;
    email: string;
    telepon: string;
    alamat: string;
}

const initialData: SupplierFormData = {
    nama: '',
    perusahaan: '',
    email: '',
    telepon: '',
    alamat: '',
};

export default function SupplierForm({
    open,
    onOpenChange,
    supplier,
}: Props) {
    const isEditing = !!supplier;
    const [isVisible, setIsVisible] = useState(false);

    const {
        data,
        setData,
        post,
        put,
        processing,
        errors,
        reset,
        clearErrors,
    } = useForm<SupplierFormData>(initialData);

    // Animasi modal.
    useEffect(() => {
        if (open) {
            const frame = requestAnimationFrame(() => {
                setIsVisible(true);
            });

            return () => cancelAnimationFrame(frame);
        }

        setIsVisible(false);
    }, [open]);

    // Mengisi form ketika modal dibuka.
    useEffect(() => {
        if (!open) return;

        clearErrors();

        if (supplier) {
            setData({
                nama: supplier.nama,
                perusahaan: supplier.perusahaan ?? '',
                email: supplier.email ?? '',
                telepon: supplier.telepon ?? '',
                alamat: supplier.alamat ?? '',
            });
        } else {
            reset();
        }
    }, [open, supplier]);

    // Menutup modal dan mereset form.
    const handleClose = () => {
        if (processing) return;

        setIsVisible(false);
        onOpenChange(false);
        reset();
        clearErrors();
    };

    // Menutup modal menggunakan Escape.
    useEffect(() => {
        if (!open) return;

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                handleClose();
            }
        };

        window.addEventListener('keydown', handleKeyDown);

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [open, processing]);

    // Mengirim data form.
    const handleSubmit = (
        e: React.FormEvent<HTMLFormElement>
    ) => {
        e.preventDefault();

        if (processing) return;

        const options = {
            preserveScroll: true,
            onSuccess: () => {
                handleClose();
            },
        };

        if (isEditing && supplier) {
            put(`/supplier/${supplier.id}`, options);
        } else {
            post('/supplier', options);
        }
    };

    const inputClass = 'h-10 bg-background';

    return (
        <div
            aria-hidden={!isVisible}
            className={`
                fixed inset-0 z-50 flex items-center justify-center
                bg-black/50 p-4
                transition-opacity duration-200 ease-out
                motion-reduce:transition-none
                ${isVisible
                    ? 'pointer-events-auto opacity-100'
                    : 'pointer-events-none opacity-0'
                }
            `}
            onMouseDown={(e) => {
                if (open && e.target === e.currentTarget) {
                    handleClose();
                }
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="supplier-form-title"
                className={`
                    flex max-h-[90vh] w-full max-w-2xl flex-col
                    overflow-hidden rounded-xl border
                    bg-background shadow-xl
                    transition-all duration-200 ease-out
                    motion-reduce:transition-none
                    ${isVisible
                        ? 'translate-y-0 scale-100 opacity-100'
                        : 'translate-y-3 scale-95 opacity-0'
                    }
                `}
            >
                {/* Header */}
                <div className="flex items-center justify-between border-b px-6 py-4">
                    <div>
                        <h2
                            id="supplier-form-title"
                            className="text-lg font-semibold"
                        >
                            {isEditing
                                ? 'Edit Supplier'
                                : 'Tambah Supplier'}
                        </h2>

                        <p className="text-sm text-muted-foreground">
                            {isEditing
                                ? 'Perbarui informasi supplier.'
                                : 'Masukkan informasi supplier baru.'}
                        </p>
                    </div>

                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={handleClose}
                        disabled={processing}
                        aria-label="Tutup modal"
                    >
                        <X className="h-4 w-4" />
                    </Button>
                </div>

                {/* Form */}
                <form
                    onSubmit={handleSubmit}
                    className="flex min-h-0 flex-1 flex-col"
                >
                    <div className="space-y-6 overflow-y-auto p-6">
                        {/* Informasi Supplier */}
                        <section className="space-y-4">
                            <div>
                                <h3 className="text-sm font-semibold">
                                    Informasi Supplier
                                </h3>

                                <p className="text-xs text-muted-foreground">
                                    Informasi dasar mengenai supplier.
                                </p>
                            </div>

                            {/* Nama Supplier */}
                            <div className="space-y-2">
                                <label
                                    htmlFor="nama"
                                    className="text-sm font-medium"
                                >
                                    Nama Supplier
                                </label>

                                <Input
                                    id="nama"
                                    className={inputClass}
                                    placeholder="Masukkan nama supplier"
                                    value={data.nama}
                                    onChange={(e) =>
                                        setData('nama', e.target.value)
                                    }
                                />

                                {errors.nama && (
                                    <p className="text-xs text-destructive">
                                        {errors.nama}
                                    </p>
                                )}
                            </div>

                            {/* Perusahaan */}
                            <div className="space-y-2">
                                <label
                                    htmlFor="perusahaan"
                                    className="text-sm font-medium"
                                >
                                    Perusahaan
                                    <span className="ml-1 text-muted-foreground">
                                        (Opsional)
                                    </span>
                                </label>

                                <Input
                                    id="perusahaan"
                                    className={inputClass}
                                    placeholder="Masukkan nama perusahaan"
                                    value={data.perusahaan}
                                    onChange={(e) =>
                                        setData(
                                            'perusahaan',
                                            e.target.value
                                        )
                                    }
                                />

                                {errors.perusahaan && (
                                    <p className="text-xs text-destructive">
                                        {errors.perusahaan}
                                    </p>
                                )}
                            </div>
                        </section>

                        <div className="border-t" />

                        {/* Informasi Kontak */}
                        <section className="space-y-4">
                            <div>
                                <h3 className="text-sm font-semibold">
                                    Informasi Kontak
                                </h3>

                                <p className="text-xs text-muted-foreground">
                                    Kontak yang dapat dihubungi.
                                </p>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                {/* Email */}
                                <div className="space-y-2">
                                    <label
                                        htmlFor="email"
                                        className="text-sm font-medium"
                                    >
                                        Email
                                        <span className="ml-1 text-muted-foreground">
                                            (Opsional)
                                        </span>
                                    </label>

                                    <Input
                                        id="email"
                                        type="email"
                                        className={inputClass}
                                        placeholder="supplier@email.com"
                                        value={data.email}
                                        onChange={(e) =>
                                            setData(
                                                'email',
                                                e.target.value
                                            )
                                        }
                                    />

                                    {errors.email && (
                                        <p className="text-xs text-destructive">
                                            {errors.email}
                                        </p>
                                    )}
                                </div>

                                {/* Telepon */}
                                <div className="space-y-2">
                                    <label
                                        htmlFor="telepon"
                                        className="text-sm font-medium"
                                    >
                                        Telepon
                                        <span className="ml-1 text-muted-foreground">
                                            (Opsional)
                                        </span>
                                    </label>

                                    <Input
                                        id="telepon"
                                        type="tel"
                                        className={inputClass}
                                        placeholder="Contoh: 081234567890"
                                        value={data.telepon}
                                        onChange={(e) =>
                                            setData(
                                                'telepon',
                                                e.target.value
                                            )
                                        }
                                    />

                                    {errors.telepon && (
                                        <p className="text-xs text-destructive">
                                            {errors.telepon}
                                        </p>
                                    )}
                                </div>
                            </div>

                            {/* Alamat */}
                            <div className="space-y-2">
                                <label
                                    htmlFor="alamat"
                                    className="text-sm font-medium"
                                >
                                    Alamat
                                    <span className="ml-1 text-muted-foreground">
                                        (Opsional)
                                    </span>
                                </label>

                                <textarea
                                    id="alamat"
                                    placeholder="Masukkan alamat lengkap supplier..."
                                    rows={3}
                                    value={data.alamat}
                                    onChange={(e) =>
                                        setData(
                                            'alamat',
                                            e.target.value
                                        )
                                    }
                                    className="flex min-h-20 w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                                />

                                {errors.alamat && (
                                    <p className="text-xs text-destructive">
                                        {errors.alamat}
                                    </p>
                                )}
                            </div>
                        </section>
                    </div>

                    {/* Footer */}
                    <div className="flex justify-end gap-2 border-t bg-muted/20 px-6 py-4">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleClose}
                            disabled={processing}
                        >
                            Batal
                        </Button>

                        <Button
                            type="submit"
                            disabled={processing}
                        >
                            {processing
                                ? 'Menyimpan...'
                                : isEditing
                                    ? 'Simpan Perubahan'
                                    : 'Simpan Supplier'}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}