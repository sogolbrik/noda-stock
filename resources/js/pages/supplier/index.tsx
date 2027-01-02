import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import {
    Plus,
    Search,
    Pencil,
    Trash2,
    Truck,
    CalendarDays,
} from 'lucide-react';
import { useRole } from '@/hooks/use-role';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

import Form from './form';
import ModalDelete from '@/components/modal-delete';

interface Supplier {
    id: number;
    nama: string;
    perusahaan: string | null;
    email: string | null;
    telepon: string | null;
    alamat: string | null;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface Props {
    supplier: {
        data: Supplier[];
        links: PaginationLink[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
    };
    supplier_bulan_ini: number;
    filters: {
        search?: string;
    };
}

export default function Index({
    supplier,
    supplier_bulan_ini,
    filters,
}: Props) {
    const [open, setOpen] = useState(false);
    const { canManage } = useRole();

    const [selectedSupplier, setSelectedSupplier] =
        useState<Supplier | null>(null);

    const [deleteTarget, setDeleteTarget] =
        useState<Supplier | null>(null);

    const [deleting, setDeleting] = useState(false);

    const [search, setSearch] = useState(
        filters.search ?? '',
    );

    // Membuka modal tambah.
    const handleCreate = () => {
        setSelectedSupplier(null);
        setOpen(true);
    };

    // Membuka modal edit.
    const handleEdit = (item: Supplier) => {
        setSelectedSupplier(item);
        setOpen(true);
    };

    // Menutup modal form.
    const handleClose = (value: boolean) => {
        setOpen(value);

        if (!value) {
            setSelectedSupplier(null);
        }
    };

    // Membuka modal konfirmasi hapus.
    const handleDelete = (item: Supplier) => {
        setDeleteTarget(item);
    };

    // Konfirmasi penghapusan supplier.
    const handleConfirmDelete = () => {
        if (!deleteTarget || deleting) return;

        setDeleting(true);

        router.delete(`/supplier/${deleteTarget.id}`, {
            preserveScroll: true,

            onSuccess: () => {
                setDeleteTarget(null);
            },

            onFinish: () => {
                setDeleting(false);
            },
        });
    };

    // Pencarian supplier.
    const handleSearch = (value: string) => {
        setSearch(value);

        router.get(
            '/supplier',
            {
                search: value || undefined,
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
            <Head title="Supplier" />

            <div className="space-y-6 p-6">
                {/* Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">
                            Supplier
                        </h1>

                        <p className="mt-1 text-sm text-muted-foreground">
                            Kelola data supplier dan pemasok barang inventory kamu.
                        </p>
                    </div>

                    {canManage && (
                        <Button onClick={handleCreate}>
                            <Plus className="mr-2 size-4" />
                            Tambah Supplier
                        </Button>
                    )}
                </div>

                {/* Summary */}
                <div className="grid gap-4 sm:grid-cols-2">
                    {/* Total Supplier */}
                    <div className="rounded-xl border border-border bg-background p-5">
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-muted-foreground">
                                Total Supplier
                            </p>

                            <div className="rounded-lg border p-2 text-muted-foreground">
                                <Truck className="size-5" />
                            </div>
                        </div>

                        <p className="mt-2 text-2xl font-semibold">
                            {supplier.total}
                        </p>

                        <p className="mt-1 text-xs text-muted-foreground">
                            Total seluruh supplier yang terdaftar.
                        </p>
                    </div>

                    {/* Supplier Bulan Ini */}
                    <div className="rounded-xl border border-border bg-background p-5">
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-muted-foreground">
                                Supplier Bulan Ini
                            </p>

                            <div className="rounded-lg border p-2 text-muted-foreground">
                                <CalendarDays className="size-5" />
                            </div>
                        </div>

                        <p className="mt-2 text-2xl font-semibold">
                            {supplier_bulan_ini}
                        </p>

                        <p className="mt-1 text-xs text-muted-foreground">
                            Supplier baru yang terdaftar bulan ini.
                        </p>
                    </div>
                </div>

                {/* Search */}
                <div className="flex flex-col gap-3 sm:flex-row">
                    <div className="relative flex-1">
                        <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />

                        <Input
                            placeholder="Cari nama, perusahaan, email, atau telepon..."
                            value={search}
                            onChange={(e) =>
                                handleSearch(e.target.value)
                            }
                            className="pl-9"
                        />
                    </div>
                </div>

                {/* Table */}
                <div className="overflow-hidden rounded-xl border border-border bg-background">
                    {/* Table Header */}
                    <div className="flex items-center justify-between border-b px-5 py-4">
                        <div>
                            <h2 className="font-semibold">
                                Daftar Supplier
                            </h2>

                            <p className="text-sm text-muted-foreground">
                                Total {supplier.total} supplier
                            </p>
                        </div>

                        <div className="rounded-lg border p-2 text-muted-foreground">
                            <Truck className="size-5" />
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
                                        Nama Supplier
                                    </th>

                                    <th className="px-5 py-3 text-left font-medium">
                                        Perusahaan
                                    </th>

                                    <th className="px-5 py-3 text-left font-medium">
                                        Kontak
                                    </th>

                                    <th className="px-5 py-3 text-left font-medium">
                                        Alamat
                                    </th>

                                    {canManage && (
                                        <th className="px-5 py-3 text-right font-medium">
                                            Aksi
                                        </th>
                                    )}
                                </tr>
                            </thead>

                            <tbody className="divide-y">
                                {supplier.data.length > 0 ? (
                                    supplier.data.map(
                                        (item, index) => (
                                            <tr
                                                key={item.id}
                                                className="transition-colors hover:bg-muted/30"
                                            >
                                                <td className="px-5 py-4 text-muted-foreground">
                                                    {(supplier.current_page - 1) *
                                                        supplier.per_page +
                                                        index +
                                                        1}
                                                </td>

                                                <td className="px-5 py-4">
                                                    <p className="font-medium">
                                                        {item.nama}
                                                    </p>
                                                </td>

                                                <td className="px-5 py-4">
                                                    {item.perusahaan || '-'}
                                                </td>

                                                <td className="px-5 py-4">
                                                    <div className="space-y-1">
                                                        <p>
                                                            {item.email || '-'}
                                                        </p>

                                                        <p className="text-xs text-muted-foreground">
                                                            {item.telepon || '-'}
                                                        </p>
                                                    </div>
                                                </td>

                                                <td className="max-w-xs px-5 py-4">
                                                    <p
                                                        className="line-clamp-2 text-muted-foreground"
                                                        title={item.alamat ?? ''}
                                                    >
                                                        {item.alamat || '-'}
                                                    </p>
                                                </td>

                                                {canManage && (
                                                    <td className="px-5 py-4">
                                                        <div className="flex justify-end gap-2">
                                                            {/* Edit */}
                                                            <Button
                                                                variant="outline"
                                                                size="icon"
                                                                className="size-8"
                                                                onClick={() =>
                                                                    handleEdit(item)
                                                                }
                                                                title="Edit supplier"
                                                            >
                                                                <Pencil className="size-4" />
                                                            </Button>

                                                            {/* Delete */}
                                                            <Button
                                                                variant="outline"
                                                                size="icon"
                                                                className="size-8 text-destructive hover:bg-destructive hover:text-destructive-foreground"
                                                                onClick={() =>
                                                                    handleDelete(item)
                                                                }
                                                                title="Hapus supplier"
                                                            >
                                                                <Trash2 className="size-4" />
                                                            </Button>
                                                        </div>
                                                    </td>
                                                )}
                                            </tr>
                                        ),
                                    )
                                ) : (
                                    <tr>
                                        <td
                                            colSpan={canManage ? 6 : 5}
                                            className="px-5 py-16 text-center"
                                        >
                                            <Truck className="mx-auto mb-3 size-10 text-muted-foreground/40" />

                                            <p className="font-medium">
                                                {search
                                                    ? 'Supplier tidak ditemukan'
                                                    : 'Belum ada supplier'}
                                            </p>

                                            <p className="mt-1 text-sm text-muted-foreground">
                                                {search
                                                    ? 'Coba gunakan kata kunci lain.'
                                                    : canManage
                                                        ? 'Mulai dengan menambahkan supplier pertama.'
                                                        : 'Data supplier belum tersedia.'}
                                            </p>

                                            {!search && canManage && (
                                                <Button variant="outline" className="mt-4" onClick={handleCreate}>
                                                    <Plus className="mr-2 size-4" />
                                                    Tambah Supplier
                                                </Button>
                                            )}
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    <div className="flex flex-col justify-between gap-3 border-t px-5 py-4 sm:flex-row sm:items-center">
                        <p className="text-sm text-muted-foreground">
                            Halaman {supplier.current_page} dari{' '}
                            {supplier.last_page}
                        </p>

                        <div className="flex flex-wrap gap-1">
                            {supplier.links.map((link, index) => (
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

            {canManage && (
                <>
                    {/* Create / Edit Modal */}
                    < Form
                        open={open}
                        onOpenChange={handleClose}
                        supplier={selectedSupplier}
                    />

                    {/* Delete Confirmation Modal */}
                    <ModalDelete
                        open={!!deleteTarget}
                        onOpenChange={(value) => {
                            if (!value) {
                                setDeleteTarget(null);
                            }
                        }}
                        title="Hapus Supplier"
                        description="Supplier yang dihapus tidak akan tersedia lagi dalam daftar supplier."
                        itemName={deleteTarget?.nama}
                        loading={deleting}
                        onConfirm={handleConfirmDelete}
                    />
                </>
            )}

        </>
    );
}

Index.layout = {
    breadcrumbs: [
        { title: 'Supplier', href: '/supplier' },
    ],
};