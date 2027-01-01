import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowDownToLine,
    ArrowLeft,
    ArrowUpFromLine,
    CalendarDays,
    ChevronLeft,
    ChevronRight,
    ClipboardList,
    Search,
    X,
} from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface Produk {
    id: number;
    kode_produk: string;
    nama: string;
    satuan: string;
}

interface User {
    id: number;
    name: string;
}

interface Transaksi {
    id: number;
    kode_transaksi: string;
}

interface RiwayatStock {
    id: number;
    jenis_transaksi: 'masuk' | 'keluar';
    aksi: 'dibuat' | 'dibatalkan';
    jumlah: number;
    stok_sebelum: number;
    stok_sesudah: number;
    keterangan: string | null;
    created_at: string;
    produk: Produk;
    user: User;
    stok_masuk: Transaksi | null;
    stok_keluar: Transaksi | null;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface PaginatedData {
    data: RiwayatStock[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    links: PaginationLink[];
    from: number | null;
    to: number | null;
}

interface Filters {
    search?: string;
    jenis_transaksi?: string;
    aksi?: string;
    tanggal_awal?: string;
    tanggal_akhir?: string;
}

interface Props {
    riwayatStocks: PaginatedData;
    filters: Filters;
    total_riwayat: number;
    total_masuk: number;
    total_keluar: number;
    total_dibatalkan: number;
}

export default function Index({
    riwayatStocks,
    filters,
    total_riwayat,
    total_masuk,
    total_keluar,
    total_dibatalkan,
}: Props) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [jenisTransaksi, setJenisTransaksi] = useState(filters.jenis_transaksi ?? '');
    const [aksi, setAksi] = useState(filters.aksi ?? '');
    const [tanggalAwal, setTanggalAwal] = useState(filters.tanggal_awal ?? '');
    const [tanggalAkhir, setTanggalAkhir] = useState(filters.tanggal_akhir ?? '');

    // Menerapkan filter riwayat.
    const handleFilter = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        router.get('/riwayat-stok', {
            search,
            jenis_transaksi: jenisTransaksi,
            aksi,
            tanggal_awal: tanggalAwal,
            tanggal_akhir: tanggalAkhir,
        }, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    // Menghapus seluruh filter.
    const resetFilter = () => {
        setSearch('');
        setJenisTransaksi('');
        setAksi('');
        setTanggalAwal('');
        setTanggalAkhir('');

        router.get('/riwayat-stok', {}, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    // Mengambil kode transaksi.
    const getKodeTransaksi = (riwayat: RiwayatStock) => {
        return riwayat.stok_masuk?.kode_transaksi
            ?? riwayat.stok_keluar?.kode_transaksi
            ?? '-';
    };

    // Format tanggal dan waktu.
    const formatTanggal = (tanggal: string) => {
        return new Date(tanggal).toLocaleString('id-ID', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const hasFilter = Boolean(
        filters.search
        || filters.jenis_transaksi
        || filters.aksi
        || filters.tanggal_awal
        || filters.tanggal_akhir,
    );

    return (
        <>
            <Head title="Riwayat Stok" />

            <div className="space-y-6 p-6">
                {/* Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-4">
                        <Button
                            variant="outline"
                            size="icon"
                            asChild
                        >
                            <Link href="/dashboard">
                                <ArrowLeft className="size-4" />
                            </Link>
                        </Button>

                        <div>
                            <h1 className="text-2xl font-semibold tracking-tight">
                                Riwayat Stok
                            </h1>

                            <p className="mt-1 text-sm text-muted-foreground">
                                Catatan seluruh perubahan stok produk.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Statistik */}
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <div className="rounded-xl border bg-background p-5">
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-muted-foreground">
                                Total Riwayat
                            </p>

                            <ClipboardList className="size-5 text-muted-foreground" />
                        </div>

                        <p className="mt-3 text-2xl font-semibold tabular-nums">
                            {total_riwayat.toLocaleString('id-ID')}
                        </p>

                        <p className="mt-1 text-xs text-muted-foreground">
                            Seluruh perubahan stok
                        </p>
                    </div>

                    <div className="rounded-xl border bg-background p-5">
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-muted-foreground">
                                Stok Masuk
                            </p>

                            <ArrowDownToLine className="size-5 text-muted-foreground" />
                        </div>

                        <p className="mt-3 text-2xl font-semibold tabular-nums">
                            {total_masuk.toLocaleString('id-ID')}
                        </p>

                        <p className="mt-1 text-xs text-muted-foreground">
                            Perubahan stok bertambah
                        </p>
                    </div>

                    <div className="rounded-xl border bg-background p-5">
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-muted-foreground">
                                Stok Keluar
                            </p>

                            <ArrowUpFromLine className="size-5 text-muted-foreground" />
                        </div>

                        <p className="mt-3 text-2xl font-semibold tabular-nums">
                            {total_keluar.toLocaleString('id-ID')}
                        </p>

                        <p className="mt-1 text-xs text-muted-foreground">
                            Perubahan stok berkurang
                        </p>
                    </div>

                    <div className="rounded-xl border bg-background p-5">
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-muted-foreground">
                                Pembatalan
                            </p>

                            <X className="size-5 text-muted-foreground" />
                        </div>

                        <p className="mt-3 text-2xl font-semibold tabular-nums">
                            {total_dibatalkan.toLocaleString('id-ID')}
                        </p>

                        <p className="mt-1 text-xs text-muted-foreground">
                            Perubahan akibat pembatalan
                        </p>
                    </div>
                </div>

                {/* Filter */}
                <div className="rounded-xl border bg-background">
                    <div className="border-b px-5 py-4">
                        <h2 className="font-semibold">
                            Filter Riwayat
                        </h2>

                        <p className="text-sm text-muted-foreground">
                            Cari dan saring catatan perubahan stok.
                        </p>
                    </div>

                    <form onSubmit={handleFilter} className="space-y-4 p-5">
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {/* Pencarian */}
                            <div className="space-y-2">
                                <label className="text-sm font-medium">
                                    Pencarian
                                </label>

                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                                    <Input
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        placeholder="Produk, kode transaksi, pengguna..."
                                        className="pl-9"
                                    />
                                </div>
                            </div>

                            {/* Jenis Transaksi */}
                            <div className="space-y-2">
                                <label className="text-sm font-medium">
                                    Jenis Perubahan Stok
                                </label>

                                <select
                                    value={jenisTransaksi}
                                    onChange={(e) => setJenisTransaksi(e.target.value)}
                                    className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                                >
                                    <option value="">Semua jenis</option>
                                    <option value="masuk">Stok Masuk</option>
                                    <option value="keluar">Stok Keluar</option>
                                </select>
                            </div>

                            {/* Aksi */}
                            <div className="space-y-2">
                                <label className="text-sm font-medium">
                                    Aktivitas
                                </label>

                                <select
                                    value={aksi}
                                    onChange={(e) => setAksi(e.target.value)}
                                    className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                                >
                                    <option value="">Semua aktivitas</option>
                                    <option value="dibuat">Transaksi Dibuat</option>
                                    <option value="dibatalkan">Pembatalan</option>
                                </select>
                            </div>

                            {/* Tanggal Awal */}
                            <div className="space-y-2">
                                <label className="text-sm font-medium">
                                    Tanggal Awal
                                </label>

                                <Input
                                    type="date"
                                    value={tanggalAwal}
                                    onChange={(e) => setTanggalAwal(e.target.value)}
                                />
                            </div>

                            {/* Tanggal Akhir */}
                            <div className="space-y-2">
                                <label className="text-sm font-medium">
                                    Tanggal Akhir
                                </label>

                                <Input
                                    type="date"
                                    value={tanggalAkhir}
                                    onChange={(e) => setTanggalAkhir(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <Button type="submit">
                                <Search className="mr-2 size-4" />
                                Terapkan Filter
                            </Button>

                            {hasFilter && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={resetFilter}
                                >
                                    <X className="mr-2 size-4" />
                                    Reset
                                </Button>
                            )}
                        </div>
                    </form>
                </div>

                {/* Tabel Riwayat */}
                <div className="overflow-hidden rounded-xl border bg-background">
                    <div className="border-b px-5 py-4">
                        <h2 className="font-semibold">
                            Daftar Riwayat
                        </h2>

                        <p className="text-sm text-muted-foreground">
                            {riwayatStocks.total.toLocaleString('id-ID')} catatan ditemukan.
                        </p>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-240 text-sm">
                            <thead className="bg-muted/40 text-muted-foreground">
                                <tr className="border-b">
                                    <th className="px-5 py-3 text-left font-medium">
                                        Waktu
                                    </th>

                                    <th className="px-5 py-3 text-left font-medium">
                                        Produk
                                    </th>

                                    <th className="px-5 py-3 text-left font-medium">
                                        Transaksi
                                    </th>

                                    <th className="px-5 py-3 text-left font-medium">
                                        Aktivitas
                                    </th>

                                    <th className="px-5 py-3 text-right font-medium">
                                        Perubahan
                                    </th>

                                    <th className="px-5 py-3 text-right font-medium">
                                        Stok
                                    </th>

                                    <th className="px-5 py-3 text-left font-medium">
                                        Pengguna
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y">
                                {riwayatStocks.data.length > 0 ? (
                                    riwayatStocks.data.map((riwayat) => (
                                        <tr key={riwayat.id} className="hover:bg-muted/30">
                                            <td className="whitespace-nowrap px-5 py-4 text-muted-foreground">
                                                {formatTanggal(riwayat.created_at)}
                                            </td>

                                            <td className="px-5 py-4">
                                                <p className="font-medium">
                                                    {riwayat.produk?.nama ?? 'Produk dihapus'}
                                                </p>

                                                <p className="mt-1 text-xs text-muted-foreground">
                                                    {riwayat.produk?.kode_produk ?? '-'}
                                                </p>
                                            </td>

                                            <td className="px-5 py-4">
                                                <p className="font-medium">
                                                    {getKodeTransaksi(riwayat)}
                                                </p>

                                                <p className="mt-1 text-xs text-muted-foreground">
                                                    {riwayat.jenis_transaksi === 'masuk'
                                                        ? 'Stok Masuk'
                                                        : 'Stok Keluar'}
                                                </p>
                                            </td>

                                            <td className="px-5 py-4">
                                                <span className={`inline-flex rounded-md border px-2 py-1 text-xs font-medium ${riwayat.aksi === 'dibatalkan'
                                                    ? 'border-destructive/30 text-destructive'
                                                    : 'border-border text-foreground'
                                                    }`}>
                                                    {riwayat.aksi === 'dibatalkan'
                                                        ? 'Dibatalkan'
                                                        : 'Dibuat'}
                                                </span>
                                            </td>

                                            <td className={`whitespace-nowrap px-5 py-4 text-right font-medium tabular-nums ${riwayat.jenis_transaksi === 'masuk'
                                                ? 'text-foreground'
                                                : 'text-muted-foreground'
                                                }`}>
                                                {riwayat.jenis_transaksi === 'masuk' ? '+' : '-'}
                                                {riwayat.jumlah.toLocaleString('id-ID')}
                                                {' '}
                                                {riwayat.produk?.satuan ?? ''}
                                            </td>

                                            <td className="whitespace-nowrap px-5 py-4 text-right tabular-nums">
                                                <span className="text-muted-foreground">
                                                    {riwayat.stok_sebelum.toLocaleString('id-ID')}
                                                </span>

                                                <span className="mx-2 text-muted-foreground">
                                                    →
                                                </span>

                                                <span className="font-medium">
                                                    {riwayat.stok_sesudah.toLocaleString('id-ID')}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4">
                                                <p className="font-medium">
                                                    {riwayat.user?.name ?? '-'}
                                                </p>

                                                {riwayat.keterangan && (
                                                    <p className="mt-1 max-w-48 truncate text-xs text-muted-foreground">
                                                        {riwayat.keterangan}
                                                    </p>
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan={7}
                                            className="px-5 py-12 text-center"
                                        >
                                            <ClipboardList className="mx-auto size-8 text-muted-foreground" />

                                            <p className="mt-3 font-medium">
                                                Riwayat tidak ditemukan
                                            </p>

                                            <p className="mt-1 text-sm text-muted-foreground">
                                                Belum ada perubahan stok yang sesuai dengan filter.
                                            </p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {riwayatStocks.data.length > 0 && (
                        <div className="flex flex-col justify-between gap-4 border-t px-5 py-4 sm:flex-row sm:items-center">
                            <p className="text-sm text-muted-foreground">
                                Menampilkan {riwayatStocks.from ?? 0} sampai {riwayatStocks.to ?? 0}
                                {' '}dari {riwayatStocks.total.toLocaleString('id-ID')} data
                            </p>

                            <div className="flex flex-wrap items-center gap-1">
                                {riwayatStocks.links.map((link, index) => {
                                    const isPrevious = index === 0;
                                    const isNext = index === riwayatStocks.links.length - 1;

                                    return (
                                        <Button
                                            key={index}
                                            type="button"
                                            size="icon"
                                            variant={link.active ? 'default' : 'outline'}
                                            disabled={!link.url}
                                            onClick={() => link.url && router.get(link.url, {}, {
                                                preserveState: true,
                                                preserveScroll: true,
                                            })}
                                            className="size-9"
                                        >
                                            {isPrevious ? (
                                                <ChevronLeft className="size-4" />
                                            ) : isNext ? (
                                                <ChevronRight className="size-4" />
                                            ) : (
                                                <span dangerouslySetInnerHTML={{ __html: link.label }} />
                                            )}
                                        </Button>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}

Index.layout = {
    breadcrumbs: [{ title: 'Riwayat Stok', href: '/riwayat-stok' }],
};