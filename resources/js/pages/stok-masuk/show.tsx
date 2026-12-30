import { Head, Link } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowDownToLine,
    CalendarDays,
    Truck,
    User,
} from 'lucide-react';

import { Button } from '@/components/ui/button';

interface Detail {
    id: number;
    jumlah: number;
    harga_beli: string;
    subtotal: string;
    produk: {
        id: number;
        kode_produk: string;
        nama: string;
        satuan: string;
    };
}

interface StokMasuk {
    id: number;
    kode_transaksi: string;
    tanggal: string;
    keterangan: string | null;
    supplier: {
        nama: string;
        perusahaan: string | null;
        email: string | null;
        telepon: string | null;
        alamat: string | null;
    };
    user: {
        name: string;
    };
    details: Detail[];
}

interface Props {
    stokMasuk: StokMasuk;
    total: string | number;
}

const formatRupiah = (value: string | number) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(Number(value));
};

const formatTanggal = (value: string) => {
    return new Intl.DateTimeFormat('id-ID', {
        dateStyle: 'long',
    }).format(new Date(value));
};

export default function Show({
    stokMasuk,
    total,
}: Props) {
    return (
        <>
            <Head title={stokMasuk.kode_transaksi} />

            <div className="space-y-6 p-6">
                {/* Header */}
                <div className="flex items-center gap-4">
                    <Button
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
                            Detail Stok Masuk
                        </h1>

                        <p className="mt-1 font-mono text-sm text-muted-foreground">
                            {stokMasuk.kode_transaksi}
                        </p>
                    </div>
                </div>

                {/* Informasi Transaksi */}
                <div className="grid gap-4 lg:grid-cols-2">
                    <div className="rounded-xl border bg-background">
                        <div className="flex items-center gap-3 border-b px-5 py-4">
                            <div className="rounded-lg border p-2 text-muted-foreground">
                                <ArrowDownToLine className="size-5" />
                            </div>

                            <h2 className="font-semibold">
                                Informasi Transaksi
                            </h2>
                        </div>

                        <div className="space-y-4 p-5 text-sm">
                            <div>
                                <p className="text-muted-foreground">
                                    Kode Transaksi
                                </p>

                                <p className="mt-1 font-mono font-medium">
                                    {stokMasuk.kode_transaksi}
                                </p>
                            </div>

                            <div>
                                <div className="flex items-center gap-2 text-muted-foreground">
                                    <CalendarDays className="size-4" />
                                    Tanggal
                                </div>

                                <p className="mt-1 font-medium">
                                    {formatTanggal(stokMasuk.tanggal)}
                                </p>
                            </div>

                            <div>
                                <div className="flex items-center gap-2 text-muted-foreground">
                                    <User className="size-4" />
                                    Dicatat Oleh
                                </div>

                                <p className="mt-1 font-medium">
                                    {stokMasuk.user.name}
                                </p>
                            </div>

                            <div>
                                <p className="text-muted-foreground">
                                    Keterangan
                                </p>

                                <p className="mt-1">
                                    {stokMasuk.keterangan || '-'}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Informasi Supplier */}
                    <div className="rounded-xl border bg-background">
                        <div className="flex items-center gap-3 border-b px-5 py-4">
                            <div className="rounded-lg border p-2 text-muted-foreground">
                                <Truck className="size-5" />
                            </div>

                            <h2 className="font-semibold">
                                Informasi Supplier
                            </h2>
                        </div>

                        <div className="space-y-4 p-5 text-sm">
                            <div>
                                <p className="text-muted-foreground">
                                    Nama Supplier
                                </p>

                                <p className="mt-1 font-medium">
                                    {stokMasuk.supplier.nama}
                                </p>
                            </div>

                            <div>
                                <p className="text-muted-foreground">
                                    Perusahaan
                                </p>

                                <p className="mt-1">
                                    {stokMasuk.supplier.perusahaan || '-'}
                                </p>
                            </div>

                            <div>
                                <p className="text-muted-foreground">
                                    Email
                                </p>

                                <p className="mt-1">
                                    {stokMasuk.supplier.email || '-'}
                                </p>
                            </div>

                            <div>
                                <p className="text-muted-foreground">
                                    Telepon
                                </p>

                                <p className="mt-1">
                                    {stokMasuk.supplier.telepon || '-'}
                                </p>
                            </div>

                            <div>
                                <p className="text-muted-foreground">
                                    Alamat
                                </p>

                                <p className="mt-1">
                                    {stokMasuk.supplier.alamat || '-'}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Detail Produk */}
                <div className="overflow-hidden rounded-xl border bg-background">
                    <div className="flex items-center justify-between border-b px-5 py-4">
                        <div>
                            <h2 className="font-semibold">
                                Detail Produk
                            </h2>

                            <p className="text-sm text-muted-foreground">
                                {stokMasuk.details.length} jenis produk
                            </p>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-muted/40 text-muted-foreground">
                                <tr className="border-b">
                                    <th className="px-5 py-3 text-left font-medium">
                                        #
                                    </th>

                                    <th className="px-5 py-3 text-left font-medium">
                                        Produk
                                    </th>

                                    <th className="px-5 py-3 text-center font-medium">
                                        Jumlah
                                    </th>

                                    <th className="px-5 py-3 text-right font-medium">
                                        Harga Beli
                                    </th>

                                    <th className="px-5 py-3 text-right font-medium">
                                        Subtotal
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y">
                                {stokMasuk.details.map(
                                    (item, index) => (
                                        <tr key={item.id}>
                                            <td className="px-5 py-4 text-muted-foreground">
                                                {index + 1}
                                            </td>

                                            <td className="px-5 py-4">
                                                <p className="font-medium">
                                                    {item.produk.nama}
                                                </p>

                                                <p className="font-mono text-xs text-muted-foreground">
                                                    {item.produk.kode_produk}
                                                </p>
                                            </td>

                                            <td className="px-5 py-4 text-center">
                                                {item.jumlah}{' '}
                                                <span className="text-muted-foreground">
                                                    {item.produk.satuan}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4 text-right">
                                                {formatRupiah(item.harga_beli)}
                                            </td>

                                            <td className="px-5 py-4 text-right font-medium">
                                                {formatRupiah(item.subtotal)}
                                            </td>
                                        </tr>
                                    ),
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Total */}
                    <div className="flex justify-end border-t px-5 py-5">
                        <div className="w-full space-y-3 sm:max-w-xs">
                            <div className="flex justify-between text-sm text-muted-foreground">
                                <span>Jenis produk</span>

                                <span>
                                    {stokMasuk.details.length}
                                </span>
                            </div>

                            <div className="flex justify-between text-sm text-muted-foreground">
                                <span>Total barang</span>

                                <span>
                                    {stokMasuk.details.reduce(
                                        (sum, item) => sum + item.jumlah,
                                        0,
                                    )}
                                </span>
                            </div>

                            <div className="border-t" />

                            <div className="flex justify-between">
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
                <div className="flex justify-end">
                    <Button variant="outline" asChild>
                        <Link href="/stok-masuk">
                            Kembali
                        </Link>
                    </Button>
                </div>
            </div>
        </>
    );
}

Show.layout = {
    breadcrumbs: [
        {
            title: 'Stok Masuk',
            href: '/stok-masuk',
        },
        {
            title: 'Detail Stok Masuk',
            href: '#',
        },
    ],
};