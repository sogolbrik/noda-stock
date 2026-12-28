
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import { Plus, Pencil, Trash2, Folder } from 'lucide-react';

import { Button } from '@/components/ui/button';

import Form from './form';
import ModalDelete from '@/components/modal-delete';

import type { Kategori } from '@/types/kategori';

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface Props {
    kategori: {
        data: Kategori[];
        links: PaginationLink[];
        current_page: number;
        last_page: number;
        total: number;
    };
}

export default function Index({ kategori }: Props) {
    const [open, setOpen] = useState(false);
    const [selected, setSelected] = useState<Kategori | null>(null);

    const [deleteTarget, setDeleteTarget] = useState<Kategori | null>(null);
    const [deleting, setDeleting] = useState(false);

    // Membuka modal tambah.
    const handleCreate = () => {
        setSelected(null);
        setOpen(true);
    };

    // Membuka modal edit.
    const handleEdit = (item: Kategori) => {
        setSelected(item);
        setOpen(true);
    };

    // Menutup modal form.
    const handleClose = (value: boolean) => {
        setOpen(value);

        if (!value) {
            setSelected(null);
        }
    };

    // Membuka modal konfirmasi hapus.
    const handleDelete = (item: Kategori) => {
        setDeleteTarget(item);
    };

    // Konfirmasi penghapusan kategori.
    const handleConfirmDelete = () => {
        if (!deleteTarget || deleting) return;

        setDeleting(true);

        router.delete(`/kategori/${deleteTarget.id}`, {
            preserveScroll: true,

            onSuccess: () => {
                setDeleteTarget(null);
            },

            onFinish: () => {
                setDeleting(false);
            },
        });
    };

    return (
        <>
            <Head title="Kategori" />

            <div className="space-y-6 p-6">
                {/* Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">
                            Kategori
                        </h1>

                        <p className="mt-1 text-sm text-muted-foreground">
                            Kelola kategori produk inventory kamu.
                        </p>
                    </div>

                    <Button onClick={handleCreate}>
                        <Plus className="mr-2 size-4" />
                        Tambah Kategori
                    </Button>
                </div>

                {/* Table */}
                <div className="overflow-hidden rounded-xl border border-border bg-background">
                    {/* Table Header */}
                    <div className="flex items-center justify-between border-b px-5 py-4">
                        <div>
                            <h2 className="font-semibold">
                                Daftar Kategori
                            </h2>

                            <p className="text-sm text-muted-foreground">
                                Total {kategori.total} kategori
                            </p>
                        </div>

                        <div className="rounded-lg border p-2 text-muted-foreground">
                            <Folder className="size-5" />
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
                                        Nama Kategori
                                    </th>

                                    <th className="px-5 py-3 text-left font-medium">
                                        Deskripsi
                                    </th>

                                    <th className="px-5 py-3 text-right font-medium">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y">
                                {kategori.data.length > 0 ? (
                                    kategori.data.map((item, index) => (
                                        <tr
                                            key={item.id}
                                            className="transition-colors hover:bg-muted/30"
                                        >
                                            <td className="px-5 py-4 text-muted-foreground">
                                                {(kategori.current_page - 1) * 10 + index + 1}
                                            </td>

                                            <td className="px-5 py-4 font-medium">
                                                {item.nama}
                                            </td>

                                            <td className="max-w-md truncate px-5 py-4 text-muted-foreground">
                                                {item.deskripsi || '-'}
                                            </td>

                                            <td className="px-5 py-4">
                                                <div className="flex justify-end gap-2">
                                                    {/* Edit */}
                                                    <Button
                                                        variant="outline"
                                                        size="icon"
                                                        className="size-8"
                                                        onClick={() => handleEdit(item)}
                                                        title="Edit kategori"
                                                    >
                                                        <Pencil className="size-4" />
                                                    </Button>

                                                    {/* Delete */}
                                                    <Button
                                                        variant="outline"
                                                        size="icon"
                                                        className="size-8 text-destructive hover:bg-destructive hover:text-destructive-foreground"
                                                        onClick={() => handleDelete(item)}
                                                        title="Hapus kategori"
                                                    >
                                                        <Trash2 className="size-4" />
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan={4}
                                            className="px-5 py-16 text-center"
                                        >
                                            <Folder className="mx-auto mb-3 size-10 text-muted-foreground/40" />

                                            <p className="font-medium">
                                                Belum ada kategori
                                            </p>

                                            <p className="mt-1 text-sm text-muted-foreground">
                                                Mulai dengan menambahkan kategori pertama.
                                            </p>

                                            <Button
                                                variant="outline"
                                                className="mt-4"
                                                onClick={handleCreate}
                                            >
                                                <Plus className="mr-2 size-4" />
                                                Tambah Kategori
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
                            Halaman {kategori.current_page} dari {kategori.last_page}
                        </p>

                        <div className="flex flex-wrap gap-1">
                            {kategori.links.map((link, index) => (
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
                kategori={selected}
            />

            {/* Delete Confirmation Modal */}
            <ModalDelete
                open={!!deleteTarget}
                onOpenChange={(value) => {
                    if (!value) setDeleteTarget(null);
                }}
                title="Hapus Kategori"
                description="Kategori yang dihapus tidak akan tersedia lagi dalam daftar kategori."
                itemName={deleteTarget?.nama}
                loading={deleting}
                onConfirm={handleConfirmDelete}
            />
        </>
    );
}

Index.layout = {
    breadcrumbs: [{ title: 'Kategori', href: '/kategori' }],
};
