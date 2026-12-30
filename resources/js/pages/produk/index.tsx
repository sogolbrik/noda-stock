import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import {
    Plus,
    Search,
    Pencil,
    Trash2,
    Package,
    AlertTriangle,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

import Form from './form';
import ModalDelete from '@/components/modal-delete';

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
    kategori: Kategori;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface Props {
    produk: {
        data: Produk[];
        links: PaginationLink[];
        current_page: number;
        last_page: number;
        total: number;
    };
    kategori: Kategori[];
    stok_menipis: number;
    filters: {
        search?: string;
        kategori_id?: string;
        is_active?: string;
    };
}

const formatRupiah = (value: string | number) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(Number(value));
};

export default function Index({
    produk,
    kategori,
    stok_menipis,
    filters,
}: Props) {
    const [open, setOpen] = useState(false);
    const [selectedProduk, setSelectedProduk] =
        useState<Produk | null>(null);

    const [deleteTarget, setDeleteTarget] =
        useState<Produk | null>(null);
    const [deleting, setDeleting] = useState(false);

    const [search, setSearch] = useState(filters.search ?? '');
    const [kategoriId, setKategoriId] = useState(
        filters.kategori_id ?? '',
    );
    const [status, setStatus] = useState(
        filters.is_active ?? '',
    );

    // Membuka modal tambah.
    const handleCreate = () => {
        setSelectedProduk(null);
        setOpen(true);
    };

    // Membuka modal edit.
    const handleEdit = (item: Produk) => {
        setSelectedProduk(item);
        setOpen(true);
    };

    // Menutup modal form.
    const handleClose = (value: boolean) => {
        setOpen(value);

        if (!value) {
            setSelectedProduk(null);
        }
    };

    // Membuka modal konfirmasi hapus.
    const handleDelete = (item: Produk) => {
        setDeleteTarget(item);
    };

    // Konfirmasi penghapusan produk.
    const handleConfirmDelete = () => {
        if (!deleteTarget || deleting) return;

        setDeleting(true);

        router.delete(`/produk/${deleteTarget.id}`, {
            preserveScroll: true,

            onSuccess: () => {
                setDeleteTarget(null);
            },

            onFinish: () => {
                setDeleting(false);
            },
        });
    };

    // Pencarian produk.
    const handleSearch = (value: string) => {
        setSearch(value);

        router.get(
            '/produk',
            {
                search: value || undefined,
                kategori_id: kategoriId || undefined,
                is_active: status || undefined,
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    // Filter berdasarkan kategori.
    const handleKategori = (value: string) => {
        setKategoriId(value);

        router.get(
            '/produk',
            {
                search: search || undefined,
                kategori_id: value || undefined,
                is_active: status || undefined,
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    // Filter berdasarkan status produk.
    const handleStatus = (value: string) => {
        setStatus(value);

        router.get(
            '/produk',
            {
                search: search || undefined,
                kategori_id: kategoriId || undefined,
                is_active: value || undefined,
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
            <Head title="Produk" />

            <div className="space-y-6 p-6">
                {/* Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">
                            Produk
                        </h1>

                        <p className="mt-1 text-sm text-muted-foreground">
                            Kelola produk dan persediaan barang inventory kamu.
                        </p>
                    </div>

                    <Button onClick={handleCreate}>
                        <Plus className="mr-2 size-4" />
                        Tambah Produk
                    </Button>
                </div>

                {/* Summary */}
                <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-xl border border-border bg-background p-5">
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-muted-foreground">
                                Total Produk
                            </p>

                            <div className="rounded-lg border p-2 text-muted-foreground">
                                <Package className="size-5" />
                            </div>
                        </div>

                        <p className="mt-2 text-2xl font-semibold">
                            {produk.total}
                        </p>
                    </div>

                    <div className="rounded-xl border border-border bg-background p-5">
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-muted-foreground">
                                Stok Menipis
                            </p>

                            <div className="rounded-lg border p-2 text-muted-foreground">
                                <AlertTriangle className="size-5" />
                            </div>
                        </div>

                        <p className="mt-2 text-2xl font-semibold">
                            {stok_menipis}
                        </p>

                        <p className="mt-1 text-xs text-muted-foreground">
                            Total produk aktif dengan stok di bawah atau sama
                            dengan batas minimum.
                        </p>
                    </div>
                </div>

                {/* Search & Filter */}
                <div className="flex flex-col gap-3 sm:flex-row">
                    <div className="relative flex-1">
                        <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />

                        <Input
                            placeholder="Cari nama atau kode produk..."
                            value={search}
                            onChange={(e) => handleSearch(e.target.value)}
                            className="pl-9"
                        />
                    </div>

                    <select
                        value={kategoriId}
                        onChange={(e) => handleKategori(e.target.value)}
                        className="h-10 rounded-md border border-input bg-background px-3 text-sm sm:w-52"
                    >
                        <option value="">Semua Kategori</option>

                        {kategori.map((item) => (
                            <option key={item.id} value={item.id}>
                                {item.nama}
                            </option>
                        ))}
                    </select>

                    {/* Filter Status */}
                    <select
                        value={status}
                        onChange={(e) => handleStatus(e.target.value)}
                        className="h-10 rounded-md border border-input bg-background px-3 text-sm sm:w-40"
                    >
                        <option value="">Semua Status</option>
                        <option value="1">Aktif</option>
                        <option value="0">Nonaktif</option>
                    </select>
                </div>

                {/* Table */}
                <div className="overflow-hidden rounded-xl border border-border bg-background">
                    {/* Table Header */}
                    <div className="flex items-center justify-between border-b px-5 py-4">
                        <div>
                            <h2 className="font-semibold">
                                Daftar Produk
                            </h2>

                            <p className="text-sm text-muted-foreground">
                                Total {produk.total} produk
                            </p>
                        </div>

                        <div className="rounded-lg border p-2 text-muted-foreground">
                            <Package className="size-5" />
                        </div>
                    </div>

                    {/* Table Content */}
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-muted/40 text-muted-foreground">
                                <tr className="border-b">
                                    <th className="px-5 py-3 text-left font-medium">
                                        #
                                    </th>

                                    <th className="px-5 py-3 text-left font-medium">
                                        Nama Produk
                                    </th>

                                    <th className="px-5 py-3 text-left font-medium">
                                        Kategori
                                    </th>

                                    <th className="px-5 py-3 text-center font-medium">
                                        Stok
                                    </th>

                                    <th className="px-5 py-3 text-right font-medium">
                                        Harga Beli
                                    </th>

                                    <th className="px-5 py-3 text-right font-medium">
                                        Harga Jual
                                    </th>

                                    <th className="px-5 py-3 text-center font-medium">
                                        Status Stok
                                    </th>

                                    <th className="px-5 py-3 text-center font-medium">
                                        Status Produk
                                    </th>

                                    <th className="px-5 py-3 text-right font-medium">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y">
                                {produk.data.length > 0 ? (
                                    produk.data.map((item, index) => {
                                        const menipis =
                                            item.stok <= item.stok_minimum;

                                        return (
                                            <tr
                                                key={item.id}
                                                className="transition-colors hover:bg-muted/30"
                                            >
                                                <td className="px-5 py-4 text-muted-foreground">
                                                    {(produk.current_page - 1) * 10 + index + 1}
                                                </td>

                                                <td className="px-5 py-4">
                                                    <p className="font-medium">
                                                        {item.nama}
                                                    </p>

                                                    <p className="text-xs text-muted-foreground">
                                                        {item.kode_produk}
                                                    </p>
                                                </td>

                                                <td className="px-5 py-4">
                                                    {item.kategori?.nama || '-'}
                                                </td>

                                                <td className="px-5 py-4 text-center">
                                                    <span className="font-medium">
                                                        {item.stok}
                                                    </span>

                                                    <span className="ml-1 text-xs text-muted-foreground">
                                                        {item.satuan}
                                                    </span>
                                                </td>

                                                <td className="px-5 py-4 text-right">
                                                    {formatRupiah(item.harga_beli)}
                                                </td>

                                                <td className="px-5 py-4 text-right">
                                                    {formatRupiah(item.harga_jual)}
                                                </td>

                                                {/* Status Stok */}
                                                <td className="px-5 py-4 text-center">
                                                    <Badge
                                                        variant="outline"
                                                        className={
                                                            menipis
                                                                ? 'border-red-300 text-red-600 dark:border-red-800 dark:text-red-400'
                                                                : 'border-green-300 text-green-600 dark:border-green-800 dark:text-green-400'
                                                        }
                                                    >
                                                        {menipis
                                                            ? 'Stok Menipis'
                                                            : 'Tersedia'}
                                                    </Badge>
                                                </td>

                                                {/* Status Produk */}
                                                <td className="px-5 py-4 text-center">
                                                    <Badge
                                                        variant={
                                                            item.is_active
                                                                ? 'default'
                                                                : 'secondary'
                                                        }
                                                    >
                                                        {item.is_active
                                                            ? 'Aktif'
                                                            : 'Nonaktif'}
                                                    </Badge>
                                                </td>

                                                <td className="px-5 py-4">
                                                    <div className="flex justify-end gap-2">
                                                        {/* Edit */}
                                                        <Button
                                                            variant="outline"
                                                            size="icon"
                                                            className="size-8"
                                                            onClick={() => handleEdit(item)}
                                                            title="Edit produk"
                                                        >
                                                            <Pencil className="size-4" />
                                                        </Button>

                                                        {/* Delete */}
                                                        <Button
                                                            variant="outline"
                                                            size="icon"
                                                            className="size-8 text-destructive hover:bg-destructive hover:text-destructive-foreground"
                                                            onClick={() => handleDelete(item)}
                                                            title="Hapus produk"
                                                        >
                                                            <Trash2 className="size-4" />
                                                        </Button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td
                                            colSpan={9}
                                            className="px-5 py-16 text-center"
                                        >
                                            <Package className="mx-auto mb-3 size-10 text-muted-foreground/40" />

                                            <p className="font-medium">
                                                Belum ada produk
                                            </p>

                                            <p className="mt-1 text-sm text-muted-foreground">
                                                Mulai dengan menambahkan produk pertama.
                                            </p>

                                            <Button
                                                variant="outline"
                                                className="mt-4"
                                                onClick={handleCreate}
                                            >
                                                <Plus className="mr-2 size-4" />
                                                Tambah Produk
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
                            Halaman {produk.current_page} dari {produk.last_page}
                        </p>

                        <div className="flex flex-wrap gap-1">
                            {produk.links.map((link, index) => (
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

            {/* Create / Edit Modal */}
            <Form
                open={open}
                onOpenChange={handleClose}
                produk={selectedProduk}
                kategori={kategori}
            />

            {/* Delete Confirmation Modal */}
            <ModalDelete
                open={!!deleteTarget}
                onOpenChange={(value) => {
                    if (!value) setDeleteTarget(null);
                }}
                title="Hapus Produk"
                description="Produk yang dihapus tidak akan tersedia lagi dalam daftar produk."
                itemName={deleteTarget?.nama}
                loading={deleting}
                onConfirm={handleConfirmDelete}
            />
        </>
    );
}

Index.layout = {
    breadcrumbs: [{ title: 'Produk', href: '/produk' }],
};