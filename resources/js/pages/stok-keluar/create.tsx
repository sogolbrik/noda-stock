import { Head, Link, useForm } from '@inertiajs/react';
import {
    ArrowLeft,
    Plus,
    Save,
    Trash2,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface Produk {
    id: number;
    kode_produk: string;
    nama: string;
    satuan: string;
    stok: number;
}

interface DetailForm {
    produk_id: string;
    jumlah: string;
    keterangan: string;
}

interface FormData {
    tanggal: string;
    tujuan: string;
    keterangan: string;
    details: DetailForm[];
}

interface Props {
    produk: Produk[];
    tanggal: string;
}

const emptyDetail = (): DetailForm => ({
    produk_id: '',
    jumlah: '1',
    keterangan: '',
});

export default function Create({ produk, tanggal }: Props) {
    const {
        data,
        setData,
        post,
        processing,
        errors,
    } = useForm<FormData>({
        tanggal,
        tujuan: '',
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

        setData('details', details);
    };

    // Mengambil produk yang dipilih.
    const getSelectedProduk = (produkId: string) => {
        return produk.find(
            (item) => String(item.id) === produkId,
        );
    };

    // Menghitung total barang.
    const totalBarang = data.details.reduce(
        (sum, detail) => sum + (Number(detail.jumlah) || 0),
        0,
    );

    // Submit transaksi.
    const handleSubmit = (
        e: React.FormEvent<HTMLFormElement>,
    ) => {
        e.preventDefault();

        if (processing) return;

        post('/stok-keluar');
    };

    const inputClass = 'h-10 bg-background';

    return (
        <>
            <Head title="Tambah Stok Keluar" />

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
                            <Link href="/stok-keluar">
                                <ArrowLeft className="size-4" />
                            </Link>
                        </Button>

                        <div>
                            <h1 className="text-2xl font-semibold tracking-tight">
                                Tambah Stok Keluar
                            </h1>

                            <p className="mt-1 text-sm text-muted-foreground">
                                Catat pengeluaran barang dari persediaan.
                            </p>
                        </div>
                    </div>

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

                {/* Informasi Transaksi */}
                <div className="rounded-xl border bg-background">
                    <div className="border-b px-5 py-4">
                        <h2 className="font-semibold">
                            Informasi Transaksi
                        </h2>

                        <p className="text-sm text-muted-foreground">
                            Tentukan tanggal dan tujuan pengeluaran barang.
                        </p>
                    </div>

                    <div className="space-y-4 p-5">
                        <div className="grid gap-4 sm:grid-cols-2">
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

                            {/* Tujuan */}
                            <div className="space-y-2">
                                <label
                                    htmlFor="tujuan"
                                    className="text-sm font-medium"
                                >
                                    Tujuan Pengeluaran
                                    <span className="ml-1 text-muted-foreground">
                                        (Opsional)
                                    </span>
                                </label>

                                <Input
                                    id="tujuan"
                                    type="text"
                                    className={inputClass}
                                    placeholder="Contoh: Penjualan, operasional..."
                                    value={data.tujuan}
                                    onChange={(e) =>
                                        setData(
                                            'tujuan',
                                            e.target.value,
                                        )
                                    }
                                />

                                {errors.tujuan && (
                                    <p className="text-xs text-destructive">
                                        {errors.tujuan}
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
                                placeholder="Contoh: Pengeluaran barang untuk kebutuhan operasional..."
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
                                Tambahkan produk dan jumlah yang akan dikeluarkan.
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
                        <table className="w-full min-w-200 text-sm">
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

                                    <th className="min-w-48 px-5 py-3 text-left font-medium">
                                        Keterangan
                                    </th>

                                    <th className="w-16 px-5 py-3 text-center font-medium">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y">
                                {data.details.map((detail, index) => {
                                    const selected = getSelectedProduk(
                                        detail.produk_id,
                                    );

                                    const produkError =
                                        errors[
                                        `details.${index}.produk_id`
                                        ];

                                    const jumlahError =
                                        errors[
                                        `details.${index}.jumlah`
                                        ];

                                    const keteranganError =
                                        errors[
                                        `details.${index}.keterangan`
                                        ];

                                    const jumlah = Number(detail.jumlah);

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
                                                                        i !== index &&
                                                                        row.produk_id ===
                                                                        String(item.id),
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
                                                            Stok tersedia:{' '}
                                                            {selected.stok}{' '}
                                                            {selected.satuan}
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

                                                    {selected &&
                                                        jumlah > selected.stok && (
                                                            <p className="text-xs text-destructive">
                                                                Stok tidak mencukupi.
                                                            </p>
                                                        )}

                                                    {jumlahError && (
                                                        <p className="text-xs text-destructive">
                                                            {jumlahError}
                                                        </p>
                                                    )}
                                                </div>
                                            </td>

                                            {/* Keterangan */}
                                            <td className="px-5 py-4">
                                                <div className="space-y-2">
                                                    <Input
                                                        type="text"
                                                        className={inputClass}
                                                        placeholder="Opsional"
                                                        value={detail.keterangan}
                                                        onChange={(e) =>
                                                            updateDetail(
                                                                index,
                                                                'keterangan',
                                                                e.target.value,
                                                            )
                                                        }
                                                    />

                                                    {keteranganError && (
                                                        <p className="text-xs text-destructive">
                                                            {keteranganError}
                                                        </p>
                                                    )}
                                                </div>
                                            </td>

                                            {/* Aksi */}
                                            <td className="px-5 py-4 text-center">
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    disabled={
                                                        data.details.length === 1
                                                    }
                                                    onClick={() =>
                                                        removeDetail(index)
                                                    }
                                                    className="text-muted-foreground hover:text-destructive"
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
                                    Total Pengeluaran
                                </span>

                                <span className="text-xl font-semibold">
                                    {totalBarang}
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
                        <Link href="/stok-keluar">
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
            title: 'Stok Keluar',
            href: '/stok-keluar',
        },
        {
            title: 'Tambah Stok Keluar',
            href: '/stok-keluar/create',
        },
    ],
};