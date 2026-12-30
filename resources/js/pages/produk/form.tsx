import { useEffect, useState } from 'react';
import { useForm } from '@inertiajs/react';
import { X } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface Kategori {
    id: number;
    nama: string;
}

interface Produk {
    id: number;
    kategori_id: number;
    kode_produk: string;
    nama: string;
    deskripsi: string | null;
    satuan: string;
    stok: number;
    stok_minimum: number;
    harga_beli: string;
    harga_jual: string;
    is_active: boolean;
}

interface Props {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    produk: Produk | null;
    kategori: Kategori[];
}

interface ProdukFormData {
    kategori_id: string;
    kode_produk: string;
    nama: string;
    deskripsi: string;
    satuan: string;
    stok: string;
    stok_minimum: string;
    harga_beli: string;
    harga_jual: string;
    is_active: boolean;
}

const initialData: ProdukFormData = {
    kategori_id: '',
    kode_produk: '',
    nama: '',
    deskripsi: '',
    satuan: 'pcs',
    stok: '0',
    stok_minimum: '0',
    harga_beli: '0',
    harga_jual: '0',
    is_active: true,
};

export default function ProdukForm({
    open,
    onOpenChange,
    produk,
    kategori,
}: Props) {
    const isEditing = !!produk;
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
    } = useForm<ProdukFormData>(initialData);

    useEffect(() => {
        if (open) {
            const frame = requestAnimationFrame(() => {
                setIsVisible(true);
            });

            return () => cancelAnimationFrame(frame);
        }

        setIsVisible(false);
    }, [open]);

    useEffect(() => {
        if (!open) return;

        clearErrors();

        if (produk) {
            setData({
                kategori_id: String(produk.kategori_id),
                kode_produk: produk.kode_produk,
                nama: produk.nama,
                deskripsi: produk.deskripsi ?? '',
                satuan: produk.satuan,
                stok: String(produk.stok),
                stok_minimum: String(produk.stok_minimum),
                harga_beli: String(produk.harga_beli),
                harga_jual: String(produk.harga_jual),
                is_active: produk.is_active,
            });
        } else {
            reset();
        }
    }, [open, produk]);

    const handleClose = () => {
        setIsVisible(false);
        onOpenChange(false);
        reset();
        clearErrors();
    };

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (processing) return;

        const options = {
            preserveScroll: true,
            onSuccess: () => handleClose(),
        };

        if (isEditing && produk) {
            put(`/produk/${produk.id}`, options);
        } else {
            post('/produk', options);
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
                    : 'pointer-events-none opacity-0'}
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
                aria-labelledby="produk-form-title"
                className={`
                    flex max-h-[90vh] w-full max-w-2xl flex-col
                    overflow-hidden rounded-xl border
                    bg-background shadow-xl
                    transition-all duration-200 ease-out
                    motion-reduce:transition-none
                    ${isVisible
                        ? 'translate-y-0 scale-100 opacity-100'
                        : 'translate-y-3 scale-95 opacity-0'}
                `}
            >
                {/* Header */}
                <div className="flex items-center justify-between border-b px-6 py-4">
                    <div>
                        <h2
                            id="produk-form-title"
                            className="text-lg font-semibold"
                        >
                            {isEditing ? 'Edit Produk' : 'Tambah Produk'}
                        </h2>

                        <p className="text-sm text-muted-foreground">
                            {isEditing
                                ? 'Perbarui informasi produk.'
                                : 'Masukkan informasi produk baru.'}
                        </p>
                    </div>

                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={handleClose}
                    >
                        <X className="h-4 w-4" />
                    </Button>
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="flex min-h-0 flex-1 flex-col"
                >
                    <div className="space-y-6 overflow-y-auto p-6">
                        {/* Informasi Produk */}
                        <section className="space-y-4">
                            <div>
                                <h3 className="text-sm font-semibold">
                                    Informasi Produk
                                </h3>

                                <p className="text-xs text-muted-foreground">
                                    Informasi dasar mengenai produk.
                                </p>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">
                                        Kategori
                                    </label>

                                    <select
                                        value={data.kategori_id}
                                        onChange={(e) =>
                                            setData('kategori_id', e.target.value)
                                        }
                                        className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                                    >
                                        <option value="">Pilih kategori</option>

                                        {kategori.map((item) => (
                                            <option key={item.id} value={item.id}>
                                                {item.nama}
                                            </option>
                                        ))}
                                    </select>

                                    {errors.kategori_id && (
                                        <p className="text-xs text-destructive">
                                            {errors.kategori_id}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-medium">
                                        Kode Produk
                                    </label>

                                    <Input
                                        className={`${inputClass} font-mono`}
                                        placeholder={
                                            isEditing
                                                ? 'Kode produk'
                                                : 'Dibuat otomatis saat disimpan'
                                        }
                                        value={data.kode_produk}
                                        readOnly
                                    />

                                    {isEditing && (
                                        <p className="text-xs text-muted-foreground">
                                            Kode produk dibuat otomatis dan tidak
                                            dapat diubah.
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium">
                                    Nama Produk
                                </label>

                                <Input
                                    className={inputClass}
                                    placeholder="Masukkan nama produk"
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

                            <div className="space-y-2">
                                <label className="text-sm font-medium">
                                    Deskripsi
                                    <span className="ml-1 text-muted-foreground">
                                        (Opsional)
                                    </span>
                                </label>

                                <textarea
                                    placeholder="Deskripsi produk..."
                                    rows={3}
                                    value={data.deskripsi}
                                    onChange={(e) =>
                                        setData('deskripsi', e.target.value)
                                    }
                                    className="flex min-h-20 w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                                />

                                {errors.deskripsi && (
                                    <p className="text-xs text-destructive">
                                        {errors.deskripsi}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium">
                                    Satuan
                                </label>

                                <Input
                                    className={inputClass}
                                    placeholder="Contoh: pcs, kg, box"
                                    value={data.satuan}
                                    onChange={(e) =>
                                        setData('satuan', e.target.value)
                                    }
                                />

                                {errors.satuan && (
                                    <p className="text-xs text-destructive">
                                        {errors.satuan}
                                    </p>
                                )}
                            </div>

                            {/* Status Produk */}
                            <div className="space-y-2">
                                <label className="text-sm font-medium">
                                    Status Produk
                                </label>

                                <select
                                    value={data.is_active ? '1' : '0'}
                                    onChange={(e) =>
                                        setData(
                                            'is_active',
                                            e.target.value === '1'
                                        )
                                    }
                                    className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                                >
                                    <option value="1">Aktif</option>
                                    <option value="0">Nonaktif</option>
                                </select>

                                <p className="text-xs text-muted-foreground">
                                    Produk nonaktif tidak tersedia untuk transaksi baru.
                                </p>

                                {errors.is_active && (
                                    <p className="text-xs text-destructive">
                                        {errors.is_active}
                                    </p>
                                )}
                            </div>
                        </section>

                        <div className="border-t" />

                        {/* Informasi Stok */}
                        <section className="space-y-4">
                            <div>
                                <h3 className="text-sm font-semibold">
                                    Informasi Stok
                                </h3>

                                <p className="text-xs text-muted-foreground">
                                    Tentukan jumlah stok dan batas minimum.
                                </p>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">
                                        Stok Awal
                                    </label>

                                    <Input
                                        type="number"
                                        min="0"
                                        className={inputClass}
                                        value={data.stok}
                                        onFocus={(e) => {
                                            if (e.target.value === '0') {
                                                setData('stok', '');
                                            }
                                        }}
                                        onChange={(e) =>
                                            setData('stok', e.target.value)
                                        }
                                    />

                                    {errors.stok && (
                                        <p className="text-xs text-destructive">
                                            {errors.stok}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-medium">
                                        Stok Minimum
                                    </label>

                                    <Input
                                        type="number"
                                        min="0"
                                        className={inputClass}
                                        value={data.stok_minimum}
                                        onFocus={(e) => {
                                            if (e.target.value === '0') {
                                                setData('stok_minimum', '');
                                            }
                                        }}
                                        onChange={(e) =>
                                            setData('stok_minimum', e.target.value)
                                        }
                                    />

                                    {errors.stok_minimum && (
                                        <p className="text-xs text-destructive">
                                            {errors.stok_minimum}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </section>

                        <div className="border-t" />

                        {/* Informasi Harga */}
                        <section className="space-y-4">
                            <div>
                                <h3 className="text-sm font-semibold">
                                    Informasi Harga
                                </h3>

                                <p className="text-xs text-muted-foreground">
                                    Masukkan harga beli dan harga jual produk.
                                </p>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">
                                        Harga Beli (Rp)
                                    </label>

                                    <Input
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        className={inputClass}
                                        placeholder="0"
                                        value={data.harga_beli}
                                        onFocus={(e) => {
                                            if (e.target.value === '0') {
                                                setData('harga_beli', '');
                                            }
                                        }}
                                        onChange={(e) =>
                                            setData('harga_beli', e.target.value)
                                        }
                                    />

                                    {errors.harga_beli && (
                                        <p className="text-xs text-destructive">
                                            {errors.harga_beli}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-medium">
                                        Harga Jual (Rp)
                                    </label>

                                    <Input
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        className={inputClass}
                                        placeholder="0"
                                        value={data.harga_jual}
                                        onFocus={(e) => {
                                            if (e.target.value === '0') {
                                                setData('harga_jual', '');
                                            }
                                        }}
                                        onChange={(e) =>
                                            setData('harga_jual', e.target.value)
                                        }
                                    />

                                    {errors.harga_jual && (
                                        <p className="text-xs text-destructive">
                                            {errors.harga_jual}
                                        </p>
                                    )}
                                </div>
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

                        <Button type="submit" disabled={processing}>
                            {processing
                                ? 'Menyimpan...'
                                : isEditing
                                    ? 'Simpan Perubahan'
                                    : 'Simpan Produk'}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}