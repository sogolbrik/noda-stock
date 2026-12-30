import { Head, Link, useForm } from '@inertiajs/react';
import {
    ArrowLeft,
    Plus,
    Save,
    Trash2,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface Supplier {
    id: number;
    nama: string;
    perusahaan: string | null;
}

interface Produk {
    id: number;
    kode_produk: string;
    nama: string;
    satuan: string;
    stok: number;
    harga_beli: string;
}

interface DetailForm {
    produk_id: string;
    jumlah: string;
    harga_beli: string;
}

interface FormData {
    supplier_id: string;
    tanggal: string;
    keterangan: string;
    details: DetailForm[];
}

interface Props {
    suppliers: Supplier[];
    produk: Produk[];
    tanggal: string;
}

const formatRupiah = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(value);
};

const emptyDetail = (): DetailForm => ({
    produk_id: '',
    jumlah: '1',
    harga_beli: '',
});

export default function Create({
    suppliers,
    produk,
    tanggal,
}: Props) {
    const {
        data,
        setData,
        post,
        processing,
        errors,
    } = useForm<FormData>({
        supplier_id: '',
        tanggal,
        keterangan: '',
        details: [emptyDetail()],
    });

    // Menambahkan baris produk.
    const addDetail = () => {
        setData('details', [
            ...data.details,
            emptyDetail(),
        ]);
    };

    // Menghapus baris produk.
    const removeDetail = (index: number) => {
        setData(
            'details',
            data.details.filter((_, i) => i !== index),
        );
    };

    // Memperbarui field pada baris produk.
    const updateDetail = (
        index: number,
        field: keyof DetailForm,
        value: string,
    ) => {
        const details = [...data.details];

        details[index] = {
            ...details[index],
            [field]: value,
        };

        // Mengisi harga acuan ketika produk dipilih.
        if (field === 'produk_id') {
            const selected = produk.find(
                (item) => String(item.id) === value,
            );

            details[index].harga_beli =
                selected?.harga_beli ?? '';
        }

        setData('details', details);
    };

    const getSubtotal = (detail: DetailForm) => {
        return (
            (Number(detail.jumlah) || 0)
            * (Number(detail.harga_beli) || 0)
        );
    };

    const total = data.details.reduce(
        (sum, detail) => sum + getSubtotal(detail),
        0,
    );

    const totalBarang = data.details.reduce(
        (sum, detail) => sum + (Number(detail.jumlah) || 0),
        0,
    );

    const handleSubmit = (
        e: React.FormEvent<HTMLFormElement>,
    ) => {
        e.preventDefault();

        if (processing) return;

        post('/stok-masuk');
    };

    const inputClass = 'h-10 bg-background';

    return (
        <>
            <Head title="Tambah Stok Masuk" />

            <form
                onSubmit={handleSubmit}
                className="space-y-6 p-6"
            >
                {/* Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-4">
                        <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            asChild
                        >
                            <Link href="/stok-masuk">
                                <ArrowLeft className="size-4" />
                            </Link>
                        </Button>

                        <div>
                            <h1 className="text-2xl font-semibold tracking-tight">
                                Tambah Stok Masuk
                            </h1>

                            <p className="mt-1 text-sm text-muted-foreground">
                                Catat penerimaan barang dari supplier.
                            </p>
                        </div>
                    </div>

                    <Button type="submit" disabled={processing}>
                        <Save className="mr-2 size-4" />

                        {processing
                            ? 'Menyimpan...'
                            : 'Simpan Transaksi'}
                    </Button>
                </div>

                {/* Informasi Transaksi */}
                <div className="rounded-xl border bg-background">
                    <div className="border-b px-5 py-4">
                        <h2 className="font-semibold">
                            Informasi Transaksi
                        </h2>

                        <p className="text-sm text-muted-foreground">
                            Pilih supplier dan tentukan tanggal penerimaan.
                        </p>
                    </div>

                    <div className="space-y-4 p-5">
                        <div className="grid gap-4 sm:grid-cols-2">
                            {/* Supplier */}
                            <div className="space-y-2">
                                <label
                                    htmlFor="supplier_id"
                                    className="text-sm font-medium"
                                >
                                    Supplier
                                </label>

                                <select
                                    id="supplier_id"
                                    value={data.supplier_id}
                                    onChange={(e) =>
                                        setData(
                                            'supplier_id',
                                            e.target.value,
                                        )
                                    }
                                    className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                                >
                                    <option value="">
                                        Pilih supplier
                                    </option>

                                    {suppliers.map((item) => (
                                        <option
                                            key={item.id}
                                            value={item.id}
                                        >
                                            {item.nama}
                                            {item.perusahaan
                                                ? ` - ${item.perusahaan}`
                                                : ''}
                                        </option>
                                    ))}
                                </select>

                                {errors.supplier_id && (
                                    <p className="text-xs text-destructive">
                                        {errors.supplier_id}
                                    </p>
                                )}
                            </div>

                            {/* Tanggal */}
                            <div className="space-y-2">
                                <label
                                    htmlFor="tanggal"
                                    className="text-sm font-medium"
                                >
                                    Tanggal
                                </label>

                                <Input
                                    id="tanggal"
                                    type="date"
                                    className={inputClass}
                                    value={data.tanggal}
                                    onChange={(e) =>
                                        setData(
                                            'tanggal',
                                            e.target.value,
                                        )
                                    }
                                />

                                {errors.tanggal && (
                                    <p className="text-xs text-destructive">
                                        {errors.tanggal}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Keterangan */}
                        <div className="space-y-2">
                            <label
                                htmlFor="keterangan"
                                className="text-sm font-medium"
                            >
                                Keterangan
                                <span className="ml-1 text-muted-foreground">
                                    (Opsional)
                                </span>
                            </label>

                            <textarea
                                id="keterangan"
                                rows={3}
                                placeholder="Contoh: Barang diterima sesuai invoice..."
                                value={data.keterangan}
                                onChange={(e) =>
                                    setData(
                                        'keterangan',
                                        e.target.value,
                                    )
                                }
                                className="flex min-h-20 w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                            />

                            {errors.keterangan && (
                                <p className="text-xs text-destructive">
                                    {errors.keterangan}
                                </p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Detail Produk */}
                <div className="rounded-xl border bg-background">
                    <div className="flex flex-col justify-between gap-4 border-b px-5 py-4 sm:flex-row sm:items-center">
                        <div>
                            <h2 className="font-semibold">
                                Detail Produk
                            </h2>

                            <p className="text-sm text-muted-foreground">
                                Tambahkan produk yang diterima dari supplier.
                            </p>
                        </div>

                        <Button
                            type="button"
                            variant="outline"
                            onClick={addDetail}
                        >
                            <Plus className="mr-2 size-4" />
                            Tambah Produk
                        </Button>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-212.5 text-sm">
                            <thead className="bg-muted/40 text-muted-foreground">
                                <tr className="border-b">
                                    <th className="w-10 px-5 py-3 text-left font-medium">
                                        #
                                    </th>

                                    <th className="min-w-60 px-5 py-3 text-left font-medium">
                                        Produk
                                    </th>

                                    <th className="w-32 px-5 py-3 text-left font-medium">
                                        Jumlah
                                    </th>

                                    <th className="w-44 px-5 py-3 text-left font-medium">
                                        Harga Beli
                                    </th>

                                    <th className="w-44 px-5 py-3 text-right font-medium">
                                        Subtotal
                                    </th>

                                    <th className="w-16 px-5 py-3 text-center font-medium">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y">
                                {data.details.map((detail, index) => {
                                    const selected = produk.find(
                                        (item) =>
                                            String(item.id)
                                            === detail.produk_id,
                                    );

                                    const produkError =
                                        errors[
                                        `details.${index}.produk_id`
                                        ];

                                    const jumlahError =
                                        errors[
                                        `details.${index}.jumlah`
                                        ];

                                    const hargaError =
                                        errors[
                                        `details.${index}.harga_beli`
                                        ];

                                    return (
                                        <tr key={index}>
                                            <td className="px-5 py-4 text-muted-foreground">
                                                {index + 1}
                                            </td>

                                            {/* Produk */}
                                            <td className="px-5 py-4">
                                                <div className="space-y-2">
                                                    <select
                                                        value={detail.produk_id}
                                                        onChange={(e) =>
                                                            updateDetail(
                                                                index,
                                                                'produk_id',
                                                                e.target.value,
                                                            )
                                                        }
                                                        className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                                                    >
                                                        <option value="">
                                                            Pilih produk
                                                        </option>

                                                        {produk.map((item) => {
                                                            const digunakan =
                                                                data.details.some(
                                                                    (row, i) =>
                                                                        i !== index
                                                                        && row.produk_id
                                                                        === String(item.id),
                                                                );

                                                            return (
                                                                <option
                                                                    key={item.id}
                                                                    value={item.id}
                                                                    disabled={digunakan}
                                                                >
                                                                    {item.nama} - {item.kode_produk}
                                                                </option>
                                                            );
                                                        })}
                                                    </select>

                                                    {selected && (
                                                        <p className="text-xs text-muted-foreground">
                                                            Stok saat ini: {selected.stok} {selected.satuan}
                                                        </p>
                                                    )}

                                                    {produkError && (
                                                        <p className="text-xs text-destructive">
                                                            {produkError}
                                                        </p>
                                                    )}
                                                </div>
                                            </td>

                                            {/* Jumlah */}
                                            <td className="px-5 py-4">
                                                <div className="space-y-2">
                                                    <Input
                                                        type="number"
                                                        min="1"
                                                        step="1"
                                                        className={inputClass}
                                                        value={detail.jumlah}
                                                        onChange={(e) =>
                                                            updateDetail(
                                                                index,
                                                                'jumlah',
                                                                e.target.value,
                                                            )
                                                        }
                                                    />

                                                    {selected && (
                                                        <p className="text-xs text-muted-foreground">
                                                            {selected.satuan}
                                                        </p>
                                                    )}

                                                    {jumlahError && (
                                                        <p className="text-xs text-destructive">
                                                            {jumlahError}
                                                        </p>
                                                    )}
                                                </div>
                                            </td>

                                            {/* Harga Beli */}
                                            <td className="px-5 py-4">
                                                <div className="space-y-2">
                                                    <Input
                                                        type="number"
                                                        min="0"
                                                        step="0.01"
                                                        placeholder="0"
                                                        className={inputClass}
                                                        value={detail.harga_beli}
                                                        onChange={(e) =>
                                                            updateDetail(
                                                                index,
                                                                'harga_beli',
                                                                e.target.value,
                                                            )
                                                        }
                                                    />

                                                    {hargaError && (
                                                        <p className="text-xs text-destructive">
                                                            {hargaError}
                                                        </p>
                                                    )}
                                                </div>
                                            </td>

                                            {/* Subtotal */}
                                            <td className="px-5 py-4 text-right font-medium">
                                                {formatRupiah(
                                                    getSubtotal(detail),
                                                )}
                                            </td>

                                            {/* Hapus Baris */}
                                            <td className="px-5 py-4 text-center">
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    className="size-8 text-destructive hover:bg-destructive hover:text-destructive-foreground"
                                                    onClick={() =>
                                                        removeDetail(index)
                                                    }
                                                    disabled={
                                                        data.details.length === 1
                                                    }
                                                    title="Hapus produk"
                                                >
                                                    <Trash2 className="size-4" />
                                                </Button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    {errors.details && (
                        <p className="px-5 py-3 text-xs text-destructive">
                            {errors.details}
                        </p>
                    )}
                </div>

                {/* Ringkasan */}
                <div className="flex justify-end">
                    <div className="w-full rounded-xl border bg-background p-5 sm:max-w-sm">
                        <h2 className="font-semibold">
                            Ringkasan Transaksi
                        </h2>

                        <div className="mt-4 space-y-3 text-sm">
                            <div className="flex justify-between text-muted-foreground">
                                <span>Jenis produk</span>
                                <span>{data.details.length}</span>
                            </div>

                            <div className="flex justify-between text-muted-foreground">
                                <span>Total barang</span>
                                <span>{totalBarang}</span>
                            </div>

                            <div className="border-t" />

                            <div className="flex items-center justify-between">
                                <span className="font-semibold">
                                    Total Pembelian
                                </span>

                                <span className="text-xl font-semibold">
                                    {formatRupiah(total)}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="flex justify-end gap-2">
                    <Button
                        type="button"
                        variant="outline"
                        disabled={processing}
                        asChild
                    >
                        <Link href="/stok-masuk">
                            Batal
                        </Link>
                    </Button>

                    <Button
                        type="submit"
                        disabled={processing}
                    >
                        <Save className="mr-2 size-4" />

                        {processing
                            ? 'Menyimpan...'
                            : 'Simpan Transaksi'}
                    </Button>
                </div>
            </form>
        </>
    );
}

Create.layout = {
    breadcrumbs: [
        {
            title: 'Stok Masuk',
            href: '/stok-masuk',
        },
        {
            title: 'Tambah Stok Masuk',
            href: '/stok-masuk/create',
        },
    ],
};