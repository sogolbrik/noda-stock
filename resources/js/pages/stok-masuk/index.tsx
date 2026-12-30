import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import {
    ArrowDownToLine,
    CalendarDays,
    Eye,
    Plus,
    Search,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface StokMasuk {
    id: number;
    kode_transaksi: string;
    tanggal: string;
    keterangan: string | null;
    details_count: number;
    details_sum_subtotal: string | number | null;
    supplier: {
        id: number;
        nama: string;
    };
    user: {
        id: number;
        name: string;
    };
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface Props {
    stokMasuk: {
        data: StokMasuk[];
        links: PaginationLink[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
    };
    total_transaksi: number;
    transaksi_bulan_ini: number;
    filters: {
        search?: string;
        tanggal_awal?: string;
        tanggal_akhir?: string;
    };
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
        dateStyle: 'medium',
    }).format(new Date(value));
};

export default function Index({
    stokMasuk,
    total_transaksi,
    transaksi_bulan_ini,
    filters,
}: Props) {
    const [search, setSearch] = useState(
        filters.search ?? '',
    );

    const [tanggalAwal, setTanggalAwal] = useState(
        filters.tanggal_awal ?? '',
    );

    const [tanggalAkhir, setTanggalAkhir] = useState(
        filters.tanggal_akhir ?? '',
    );

    const handleFilter = (
        keyword: string,
        awal: string,
        akhir: string,
    ) => {
        router.get(
            '/stok-masuk',
            {
                search: keyword || undefined,
                tanggal_awal: awal || undefined,
                tanggal_akhir: akhir || undefined,
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    return (
        <>
            <Head title="Stok Masuk" />

            <div className="space-y-6 p-6">
                {/* Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">
                            Stok Masuk
                        </h1>

                        <p className="mt-1 text-sm text-muted-foreground">
                            Kelola transaksi penerimaan barang dari supplier.
                        </p>
                    </div>

                    <Button asChild>
                        <Link href="/stok-masuk/create">
                            <Plus className="mr-2 size-4" />
                            Tambah Stok Masuk
                        </Link>
                    </Button>
                </div>

                {/* Summary */}
                <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-xl border bg-background p-5">
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-muted-foreground">
                                Total Transaksi
                            </p>

                            <div className="rounded-lg border p-2 text-muted-foreground">
                                <ArrowDownToLine className="size-5" />
                            </div>
                        </div>

                        <p className="mt-2 text-2xl font-semibold">
                            {total_transaksi}
                        </p>

                        <p className="mt-1 text-xs text-muted-foreground">
                            Seluruh transaksi stok masuk.
                        </p>
                    </div>

                    <div className="rounded-xl border bg-background p-5">
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-muted-foreground">
                                Transaksi Bulan Ini
                            </p>

                            <div className="rounded-lg border p-2 text-muted-foreground">
                                <CalendarDays className="size-5" />
                            </div>
                        </div>

                        <p className="mt-2 text-2xl font-semibold">
                            {transaksi_bulan_ini}
                        </p>

                        <p className="mt-1 text-xs text-muted-foreground">
                            Transaksi pada bulan berjalan.
                        </p>
                    </div>
                </div>

                {/* Search & Filter */}
                <div className="flex flex-col gap-3 lg:flex-row">
                    <div className="relative flex-1">
                        <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />

                        <Input
                            placeholder="Cari kode transaksi atau supplier..."
                            value={search}
                            onChange={(e) => {
                                const value = e.target.value;

                                setSearch(value);
                                handleFilter(
                                    value,
                                    tanggalAwal,
                                    tanggalAkhir,
                                );
                            }}
                            className="pl-9"
                        />
                    </div>

                    <Input
                        type="date"
                        value={tanggalAwal}
                        onChange={(e) => {
                            const value = e.target.value;

                            setTanggalAwal(value);
                            handleFilter(
                                search,
                                value,
                                tanggalAkhir,
                            );
                        }}
                        className="lg:w-44"
                    />

                    <Input
                        type="date"
                        value={tanggalAkhir}
                        onChange={(e) => {
                            const value = e.target.value;

                            setTanggalAkhir(value);
                            handleFilter(
                                search,
                                tanggalAwal,
                                value,
                            );
                        }}
                        className="lg:w-44"
                    />

                    <Button
                        variant="outline"
                        onClick={() => {
                            setSearch('');
                            setTanggalAwal('');
                            setTanggalAkhir('');
                            handleFilter('', '', '');
                        }}
                    >
                        Reset
                    </Button>
                </div>

                {/* Table */}
                <div className="overflow-hidden rounded-xl border bg-background">
                    <div className="flex items-center justify-between border-b px-5 py-4">
                        <div>
                            <h2 className="font-semibold">
                                Daftar Stok Masuk
                            </h2>

                            <p className="text-sm text-muted-foreground">
                                Total {stokMasuk.total} transaksi
                            </p>
                        </div>

                        <div className="rounded-lg border p-2 text-muted-foreground">
                            <ArrowDownToLine className="size-5" />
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
                                        Kode Transaksi
                                    </th>

                                    <th className="px-5 py-3 text-left font-medium">
                                        Tanggal
                                    </th>

                                    <th className="px-5 py-3 text-left font-medium">
                                        Supplier
                                    </th>

                                    <th className="px-5 py-3 text-center font-medium">
                                        Produk
                                    </th>

                                    <th className="px-5 py-3 text-right font-medium">
                                        Total
                                    </th>

                                    <th className="px-5 py-3 text-left font-medium">
                                        Dicatat Oleh
                                    </th>

                                    <th className="px-5 py-3 text-right font-medium">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y">
                                {stokMasuk.data.length > 0 ? (
                                    stokMasuk.data.map((item, index) => (
                                        <tr
                                            key={item.id}
                                            className="transition-colors hover:bg-muted/30"
                                        >
                                            <td className="px-5 py-4 text-muted-foreground">
                                                {(stokMasuk.current_page - 1) *
                                                    stokMasuk.per_page +
                                                    index +
                                                    1}
                                            </td>

                                            <td className="px-5 py-4">
                                                <p className="font-mono text-xs font-medium">
                                                    {item.kode_transaksi}
                                                </p>
                                            </td>

                                            <td className="px-5 py-4">
                                                {formatTanggal(item.tanggal)}
                                            </td>

                                            <td className="px-5 py-4">
                                                {item.supplier.nama}
                                            </td>

                                            <td className="px-5 py-4 text-center">
                                                {item.details_count} produk
                                            </td>

                                            <td className="px-5 py-4 text-right font-medium">
                                                {formatRupiah(
                                                    item.details_sum_subtotal ?? 0
                                                )}
                                            </td>

                                            <td className="px-5 py-4">
                                                {item.user.name}
                                            </td>

                                            <td className="px-5 py-4">
                                                <div className="flex justify-end">
                                                    <Button
                                                        variant="outline"
                                                        size="icon"
                                                        className="size-8"
                                                        title="Lihat detail"
                                                        asChild
                                                    >
                                                        <Link
                                                            href={`/stok-masuk/${item.id}`}
                                                        >
                                                            <Eye className="size-4" />
                                                        </Link>
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan={8}
                                            className="px-5 py-16 text-center"
                                        >
                                            <ArrowDownToLine className="mx-auto mb-3 size-10 text-muted-foreground/40" />

                                            <p className="font-medium">
                                                Belum ada transaksi
                                            </p>

                                            <p className="mt-1 text-sm text-muted-foreground">
                                                Mulai dengan mencatat penerimaan barang.
                                            </p>

                                            <Button
                                                variant="outline"
                                                className="mt-4"
                                                asChild
                                            >
                                                <Link href="/stok-masuk/create">
                                                    <Plus className="mr-2 size-4" />
                                                    Tambah Stok Masuk
                                                </Link>
                                            </Button>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    <div className="flex flex-col justify-between gap-3 border-t px-5 py-4 sm:flex-row sm:items-center">
                        <p className="text-sm text-muted-foreground">
                            Halaman {stokMasuk.current_page} dari{' '}
                            {stokMasuk.last_page}
                        </p>

                        <div className="flex flex-wrap gap-1">
                            {stokMasuk.links.map((link, index) => (
                                <Link
                                    key={index}
                                    href={link.url ?? '#'}
                                    preserveScroll
                                    className={`
                                        rounded-md border px-3 py-1.5 text-sm
                                        transition-colors
                                        ${link.active
                                            ? 'border-primary bg-primary text-primary-foreground'
                                            : 'border-border hover:bg-muted'
                                        }
                                        ${!link.url
                                            ? 'pointer-events-none opacity-40'
                                            : ''
                                        }
                                    `}
                                    dangerouslySetInnerHTML={{
                                        __html: link.label,
                                    }}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

Index.layout = {
    breadcrumbs: [
        { title: 'Stok Masuk', href: '/stok-masuk' },
    ],
};