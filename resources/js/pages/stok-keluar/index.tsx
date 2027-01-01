import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import {
    ArrowUpFromLine,
    CalendarDays,
    Eye,
    Plus,
    Search,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface StokKeluar {
    id: number;
    kode_transaksi: string;
    tanggal: string;
    tujuan: string | null;
    keterangan: string | null;
    details_count: number;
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
    stokKeluars: {
        data: StokKeluar[];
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

const formatTanggal = (value: string) =>
    new Intl.DateTimeFormat('id-ID', {
        dateStyle: 'medium',
    }).format(new Date(value));

export default function Index({
    stokKeluars,
    total_transaksi,
    transaksi_bulan_ini,
    filters,
}: Props) {
    const [search, setSearch] = useState(filters.search ?? '');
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
            '/stok-keluar',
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

    const resetFilter = () => {
        setSearch('');
        setTanggalAwal('');
        setTanggalAkhir('');

        handleFilter('', '', '');
    };

    return (
        <>
            <Head title="Stok Keluar" />

            <div className="space-y-6 p-6">
                {/* Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">
                            Stok Keluar
                        </h1>

                        <p className="mt-1 text-sm text-muted-foreground">
                            Kelola transaksi pengeluaran barang dari persediaan.
                        </p>
                    </div>

                    <Button asChild>
                        <Link href="/stok-keluar/create">
                            <Plus className="mr-2 size-4" />
                            Tambah Stok Keluar
                        </Link>
                    </Button>
                </div>

                {/* Statistik */}
                <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-xl border bg-background p-5">
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-muted-foreground">
                                Total Transaksi
                            </p>

                            <div className="rounded-lg border p-2 text-muted-foreground">
                                <ArrowUpFromLine className="size-5" />
                            </div>
                        </div>

                        <p className="mt-2 text-2xl font-semibold">
                            {total_transaksi}
                        </p>

                        <p className="mt-1 text-xs text-muted-foreground">
                            Seluruh transaksi stok keluar.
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

                {/* Filter */}
                <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
                    <div className="flex-1 space-y-1">
                        <div className="relative">
                            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />

                            <Input
                                placeholder="Cari kode transaksi atau tujuan..."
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
                    </div>

                    <div className="space-y-1">
                        <label className="text-xs font-medium text-muted-foreground">
                            Dari Tanggal
                        </label>

                        <Input
                            type="date"
                            value={tanggalAwal}
                            max={tanggalAkhir || undefined}
                            onChange={(e) => {
                                const value = e.target.value;

                                setTanggalAwal(value);

                                handleFilter(
                                    search,
                                    value,
                                    tanggalAkhir,
                                );
                            }}
                            className="w-full lg:w-44"
                        />
                    </div>

                    <div className="space-y-1">
                        <label className="text-xs font-medium text-muted-foreground">
                            Sampai Tanggal
                        </label>

                        <Input
                            type="date"
                            value={tanggalAkhir}
                            min={tanggalAwal || undefined}
                            onChange={(e) => {
                                const value = e.target.value;

                                setTanggalAkhir(value);

                                handleFilter(
                                    search,
                                    tanggalAwal,
                                    value,
                                );
                            }}
                            className="w-full lg:w-44"
                        />
                    </div>

                    <Button
                        variant="outline"
                        onClick={resetFilter}
                        className="w-full lg:w-auto"
                    >
                        Reset
                    </Button>
                </div>

                {/* Tabel */}
                <div className="overflow-hidden rounded-xl border bg-background">
                    <div className="flex items-center justify-between border-b px-5 py-4">
                        <div>
                            <h2 className="font-semibold">
                                Daftar Stok Keluar
                            </h2>

                            <p className="text-sm text-muted-foreground">
                                Total {stokKeluars.total} transaksi
                            </p>
                        </div>

                        <div className="rounded-lg border p-2 text-muted-foreground">
                            <ArrowUpFromLine className="size-5" />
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
                                        Tujuan
                                    </th>

                                    <th className="px-5 py-3 text-center font-medium">
                                        Produk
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
                                {stokKeluars.data.length > 0 ? (
                                    stokKeluars.data.map((item, index) => (
                                        <tr
                                            key={item.id}
                                            className="transition-colors hover:bg-muted/30"
                                        >
                                            <td className="px-5 py-4 text-muted-foreground">
                                                {(stokKeluars.current_page - 1) *
                                                    stokKeluars.per_page +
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
                                                {item.tujuan || '-'}
                                            </td>

                                            <td className="px-5 py-4 text-center">
                                                {item.details_count} produk
                                            </td>

                                            <td className="px-5 py-4">
                                                {item.user?.name ?? '-'}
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
                                                            href={`/stok-keluar/${item.id}`}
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
                                            colSpan={7}
                                            className="px-5 py-16 text-center"
                                        >
                                            <ArrowUpFromLine className="mx-auto mb-3 size-10 text-muted-foreground/40" />

                                            <p className="font-medium">
                                                Belum ada transaksi
                                            </p>

                                            <p className="mt-1 text-sm text-muted-foreground">
                                                Mulai dengan mencatat pengeluaran barang.
                                            </p>

                                            <Button
                                                variant="outline"
                                                className="mt-4"
                                                asChild
                                            >
                                                <Link href="/stok-keluar/create">
                                                    <Plus className="mr-2 size-4" />
                                                    Tambah Stok Keluar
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
                            Halaman {stokKeluars.current_page} dari{' '}
                            {stokKeluars.last_page}
                        </p>

                        <div className="flex flex-wrap gap-1">
                            {stokKeluars.links.map((link, index) => (
                                <Link
                                    key={index}
                                    href={link.url ?? '#'}
                                    preserveScroll
                                    className={`rounded-md border px-3 py-1.5 text-sm transition-colors ${link.active
                                            ? 'border-primary bg-primary text-primary-foreground'
                                            : 'border-border hover:bg-muted'
                                        } ${!link.url
                                            ? 'pointer-events-none opacity-40'
                                            : ''
                                        }`}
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
        {
            title: 'Stok Keluar',
            href: '/stok-keluar',
        },
    ],
};