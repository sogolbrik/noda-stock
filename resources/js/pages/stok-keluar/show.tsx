import { Head, Link } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowUpFromLine,
    CalendarDays,
    User,
    Package,
} from 'lucide-react';

import { Button } from '@/components/ui/button';

interface Detail {
    id: number;
    jumlah: number;
    keterangan: string | null;
    produk: {
        id: number;
        kode_produk: string;
        nama: string;
        satuan: string;
    };
}

interface StokKeluar {
    id: number;
    kode_transaksi: string;
    tanggal: string;
    tujuan: string | null;
    keterangan: string | null;
    user: {
        name: string;
    };
    details: Detail[];
}

interface Props {
    stokKeluar: StokKeluar;
}

const formatTanggal = (value: string) =>
    new Intl.DateTimeFormat('id-ID', {
        dateStyle: 'long',
    }).format(new Date(value));

export default function Show({ stokKeluar }: Props) {
    const totalBarang = stokKeluar.details.reduce(
        (sum, item) => sum + item.jumlah,
        0,
    );

    return (
        <>
            <Head title={stokKeluar.kode_transaksi} />

            <div className="space-y-6 p-6">
                {/* Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-4">
                        <Button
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
                                Detail Stok Keluar
                            </h1>

                            <p className="mt-1 font-mono text-sm text-muted-foreground">
                                {stokKeluar.kode_transaksi}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Informasi Transaksi */}
                <div className="grid gap-4 lg:grid-cols-2">
                    <div className="rounded-xl border bg-background">
                        <div className="flex items-center gap-3 border-b px-5 py-4">
                            <div className="rounded-lg border p-2 text-muted-foreground">
                                <ArrowUpFromLine className="size-5" />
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
                                    {stokKeluar.kode_transaksi}
                                </p>
                            </div>

                            <div>
                                <div className="flex items-center gap-2 text-muted-foreground">
                                    <CalendarDays className="size-4" />
                                    Tanggal
                                </div>

                                <p className="mt-1 font-medium">
                                    {formatTanggal(stokKeluar.tanggal)}
                                </p>
                            </div>

                            <div>
                                <div className="flex items-center gap-2 text-muted-foreground">
                                    <User className="size-4" />
                                    Dicatat Oleh
                                </div>

                                <p className="mt-1 font-medium">
                                    {stokKeluar.user?.name ?? '-'}
                                </p>
                            </div>

                            <div>
                                <p className="text-muted-foreground">
                                    Keterangan
                                </p>

                                <p className="mt-1 whitespace-pre-wrap">
                                    {stokKeluar.keterangan || '-'}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Informasi Tujuan */}
                    <div className="rounded-xl border bg-background">
                        <div className="flex items-center gap-3 border-b px-5 py-4">
                            <div className="rounded-lg border p-2 text-muted-foreground">
                                <Package className="size-5" />
                            </div>

                            <h2 className="font-semibold">
                                Informasi Pengeluaran
                            </h2>
                        </div>

                        <div className="space-y-4 p-5 text-sm">
                            <div>
                                <p className="text-muted-foreground">
                                    Tujuan Pengeluaran
                                </p>

                                <p className="mt-1 font-medium">
                                    {stokKeluar.tujuan || '-'}
                                </p>
                            </div>

                            <div>
                                <p className="text-muted-foreground">
                                    Jenis Produk
                                </p>

                                <p className="mt-1 font-medium">
                                    {stokKeluar.details.length} produk
                                </p>
                            </div>

                            <div>
                                <p className="text-muted-foreground">
                                    Total Barang Keluar
                                </p>

                                <p className="mt-1 text-2xl font-semibold">
                                    {totalBarang}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Detail Produk */}
                <div className="overflow-hidden rounded-xl border bg-background">
                    <div className="border-b px-5 py-4">
                        <h2 className="font-semibold">
                            Detail Produk
                        </h2>

                        <p className="text-sm text-muted-foreground">
                            {stokKeluar.details.length} jenis produk
                        </p>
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
                                        Jumlah Keluar
                                    </th>

                                    <th className="px-5 py-3 text-left font-medium">
                                        Keterangan
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y">
                                {stokKeluar.details.map((item, index) => (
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

                                        <td className="px-5 py-4 text-muted-foreground">
                                            {item.keterangan || '-'}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Ringkasan */}
                    <div className="flex justify-end border-t px-5 py-5">
                        <div className="w-full space-y-3 sm:max-w-xs">
                            <div className="flex justify-between text-sm text-muted-foreground">
                                <span>Jenis produk</span>

                                <span>
                                    {stokKeluar.details.length}
                                </span>
                            </div>

                            <div className="flex justify-between text-sm text-muted-foreground">
                                <span>Total barang</span>

                                <span>{totalBarang}</span>
                            </div>

                            <div className="border-t" />

                            <div className="flex justify-between">
                                <span className="font-semibold">
                                    Total Pengeluaran
                                </span>

                                <span className="text-xl font-semibold">
                                    {totalBarang} unit
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="flex justify-end">
                    <Button variant="outline" asChild>
                        <Link href="/stok-keluar">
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
            title: 'Stok Keluar',
            href: '/stok-keluar',
        },
        {
            title: 'Detail Stok Keluar',
            href: '#',
        },
    ],
};