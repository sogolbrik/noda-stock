
import { useState } from 'react';
import { Head, router, Link } from '@inertiajs/react';

import {
    Users,
    ShieldCheck,
    UserRound,
    Plus,
    Search,
    Pencil,
    Trash2,
    ChevronLeft,
    ChevronRight,
    Shield,
    X,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

import ModalDelete from '@/components/modal-delete';
import FormPengguna from './form';

interface Pengguna {
    id: number;
    name: string;
    email: string;
    role: 'superadmin' | 'admin' | 'staff';
    created_at: string;
}

interface Statistik {
    total: number;
    superadmin: number;
    admin: number;
    staff: number;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface PaginatedData {
    data: Pengguna[];
    current_page: number;
    last_page: number;
    from: number | null;
    to: number | null;
    total: number;
    links: PaginationLink[];
}

interface Props {
    pengguna: PaginatedData;
    statistik: Statistik;
    filters: {
        search?: string;
        role?: string;
    };
    auth_user_id: number;
}

const roleConfig = {
    superadmin: {
        label: 'Superadmin',
        className:
            'border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-900 dark:bg-violet-950 dark:text-violet-300',
        icon: ShieldCheck,
    },
    admin: {
        label: 'Admin',
        className:
            'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-900 dark:bg-blue-950 dark:text-blue-300',
        icon: Shield,
    },
    staff: {
        label: 'Staff',
        className:
            'border-border bg-muted text-muted-foreground',
        icon: UserRound,
    },
};

export default function Index({
    pengguna,
    statistik,
    filters,
    auth_user_id,
}: Props) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [role, setRole] = useState(filters.role ?? '');

    const [formOpen, setFormOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState<Pengguna | null>(null);

    const [deleteOpen, setDeleteOpen] = useState(false);
    const [deleteUser, setDeleteUser] = useState<Pengguna | null>(null);
    const [deleting, setDeleting] = useState(false);

    const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        router.get(
            '/pengguna',
            {
                search: search || undefined,
                role: role || undefined,
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    const handleReset = () => {
        setSearch('');
        setRole('');

        router.get(
            '/pengguna',
            {},
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    const handleCreate = () => {
        setSelectedUser(null);
        setFormOpen(true);
    };

    const handleEdit = (item: Pengguna) => {
        setSelectedUser(item);
        setFormOpen(true);
    };

    const handleDelete = (item: Pengguna) => {
        setDeleteUser(item);
        setDeleteOpen(true);
    };

    const confirmDelete = () => {
        if (!deleteUser || deleting) return;

        setDeleting(true);

        router.delete(`/pengguna/${deleteUser.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                setDeleteOpen(false);
                setDeleteUser(null);
            },
            onFinish: () => {
                setDeleting(false);
            },
        });
    };

    const formatDate = (date: string) => {
        return new Intl.DateTimeFormat('id-ID', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        }).format(new Date(date));
    };

    return (
        <>
            <Head title="Manajemen Pengguna" />

            {/* Main wrapper: mengikuti lebar area konten layout */}
            <div className="w-full min-w-0 max-w-full space-y-6 px-4 py-6 sm:px-6 lg:px-8">

                {/* Header */}
                <div className="flex min-w-0 flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="min-w-0">
                        <h1 className="text-2xl font-semibold tracking-tight">
                            Manajemen Pengguna
                        </h1>

                        <p className="mt-1 text-sm text-muted-foreground">
                            Kelola akun pengguna dan hak akses sistem.
                        </p>
                    </div>

                    <Button
                        onClick={handleCreate}
                        className="h-10 w-full shrink-0 rounded-lg sm:w-auto"
                    >
                        <Plus className="mr-2 size-4" />
                        Tambah Pengguna
                    </Button>
                </div>

                {/* Statistik */}
                <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <div className="min-w-0 rounded-xl border bg-card p-5">
                        <div className="flex items-center justify-between gap-3">
                            <p className="text-sm text-muted-foreground">
                                Total Pengguna
                            </p>

                            <Users className="size-5 shrink-0 text-muted-foreground" />
                        </div>

                        <p className="mt-3 text-2xl font-semibold tabular-nums">
                            {statistik.total.toLocaleString('id-ID')}
                        </p>

                        <p className="mt-1 text-xs text-muted-foreground">
                            Seluruh akun terdaftar
                        </p>
                    </div>

                    <div className="min-w-0 rounded-xl border bg-card p-5">
                        <div className="flex items-center justify-between gap-3">
                            <p className="text-sm text-muted-foreground">
                                Superadmin
                            </p>

                            <ShieldCheck className="size-5 shrink-0 text-violet-600" />
                        </div>

                        <p className="mt-3 text-2xl font-semibold tabular-nums">
                            {statistik.superadmin.toLocaleString('id-ID')}
                        </p>

                        <p className="mt-1 text-xs text-muted-foreground">
                            Pemilik sistem
                        </p>
                    </div>

                    <div className="min-w-0 rounded-xl border bg-card p-5">
                        <div className="flex items-center justify-between gap-3">
                            <p className="text-sm text-muted-foreground">
                                Admin
                            </p>

                            <Shield className="size-5 shrink-0 text-blue-600" />
                        </div>

                        <p className="mt-3 text-2xl font-semibold tabular-nums">
                            {statistik.admin.toLocaleString('id-ID')}
                        </p>

                        <p className="mt-1 text-xs text-muted-foreground">
                            Administrator sistem
                        </p>
                    </div>

                    <div className="min-w-0 rounded-xl border bg-card p-5">
                        <div className="flex items-center justify-between gap-3">
                            <p className="text-sm text-muted-foreground">
                                Staff
                            </p>

                            <UserRound className="size-5 shrink-0 text-muted-foreground" />
                        </div>

                        <p className="mt-3 text-2xl font-semibold tabular-nums">
                            {statistik.staff.toLocaleString('id-ID')}
                        </p>

                        <p className="mt-1 text-xs text-muted-foreground">
                            Pengguna operasional
                        </p>
                    </div>
                </div>

                {/* Tabel */}
                <div className="w-full min-w-0 rounded-xl border bg-card">

                    {/* Filter */}
                    <div className="min-w-0 border-b p-4">
                        <form
                            onSubmit={handleSearch}
                            className="flex min-w-0 flex-col gap-3 sm:flex-row"
                        >
                            <div className="relative min-w-0 flex-1">
                                <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />

                                <Input
                                    placeholder="Cari nama atau email..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="h-10 w-full pl-9"
                                />
                            </div>

                            <select
                                value={role}
                                onChange={(e) => setRole(e.target.value)}
                                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring sm:w-44"
                            >
                                <option value="">Semua Role</option>
                                <option value="superadmin">Superadmin</option>
                                <option value="admin">Admin</option>
                                <option value="staff">Staff</option>
                            </select>

                            <div className="flex shrink-0 gap-2">
                                <Button
                                    type="submit"
                                    variant="outline"
                                    className="h-10 flex-1 sm:flex-none"
                                >
                                    <Search className="mr-2 size-4" />
                                    Cari
                                </Button>

                                {(search || role) && (
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        className="h-10 flex-1 sm:flex-none"
                                        onClick={handleReset}
                                    >
                                        <X className="mr-2 size-4" />
                                        Reset
                                    </Button>
                                )}
                            </div>
                        </form>
                    </div>

                    {/* Table scroll hanya pada area tabel */}
                    <div className="w-full min-w-0 overflow-x-auto">
                        <table className="w-full min-w-162.5 text-sm">
                            <thead className="border-b bg-muted/40">
                                <tr className="text-left text-muted-foreground">
                                    <th className="px-5 py-3 font-medium">
                                        Pengguna
                                    </th>

                                    <th className="px-5 py-3 font-medium">
                                        Role
                                    </th>

                                    <th className="px-5 py-3 font-medium">
                                        Bergabung
                                    </th>

                                    <th className="px-5 py-3 text-right font-medium">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y">
                                {pengguna.data.length > 0 ? (
                                    pengguna.data.map((item) => {
                                        const config = roleConfig[item.role];
                                        const RoleIcon = config.icon;

                                        return (
                                            <tr
                                                key={item.id}
                                                className="transition-colors hover:bg-muted/30"
                                            >
                                                <td className="px-5 py-4">
                                                    <div className="flex min-w-0 items-center gap-3">
                                                        <div className="flex size-10 shrink-0 items-center justify-center rounded-full border bg-muted text-sm font-semibold">
                                                            {item.name
                                                                .charAt(0)
                                                                .toUpperCase()}
                                                        </div>

                                                        <div className="min-w-0">
                                                            <p className="truncate font-medium">
                                                                {item.name}

                                                                {item.id === auth_user_id && (
                                                                    <span className="ml-2 text-xs text-muted-foreground">
                                                                        (Anda)
                                                                    </span>
                                                                )}
                                                            </p>

                                                            <p className="mt-0.5 truncate text-xs text-muted-foreground">
                                                                {item.email}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>

                                                <td className="whitespace-nowrap px-5 py-4">
                                                    <span
                                                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${config.className}`}
                                                    >
                                                        <RoleIcon className="size-3.5" />
                                                        {config.label}
                                                    </span>
                                                </td>

                                                <td className="whitespace-nowrap px-5 py-4 text-muted-foreground">
                                                    {formatDate(item.created_at)}
                                                </td>

                                                <td className="px-5 py-4">
                                                    <div className="flex justify-end gap-1">
                                                        <Button
                                                            type="button"
                                                            variant="ghost"
                                                            size="icon"
                                                            className="size-9"
                                                            title="Edit pengguna"
                                                            onClick={() => handleEdit(item)}
                                                        >
                                                            <Pencil className="size-4" />
                                                        </Button>

                                                        <Button
                                                            type="button"
                                                            variant="ghost"
                                                            size="icon"
                                                            className="size-9 text-destructive hover:bg-destructive/10 hover:text-destructive"
                                                            title="Hapus pengguna"
                                                            disabled={item.id === auth_user_id}
                                                            onClick={() => handleDelete(item)}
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
                                            colSpan={4}
                                            className="px-5 py-16 text-center"
                                        >
                                            <div className="flex flex-col items-center">
                                                <Users className="mb-3 size-10 text-muted-foreground/40" />

                                                <p className="font-medium">
                                                    Pengguna tidak ditemukan
                                                </p>

                                                <p className="mt-1 text-sm text-muted-foreground">
                                                    Belum ada data yang sesuai dengan pencarian.
                                                </p>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {pengguna.total > 0 && (
                        <div className="flex min-w-0 flex-col items-center justify-between gap-4 border-t px-5 py-4 sm:flex-row">
                            <p className="text-center text-xs text-muted-foreground sm:text-left">
                                Menampilkan{' '}
                                <span className="font-medium text-foreground">
                                    {pengguna.from}
                                </span>
                                {' - '}
                                <span className="font-medium text-foreground">
                                    {pengguna.to}
                                </span>
                                {' dari '}
                                <span className="font-medium text-foreground">
                                    {pengguna.total}
                                </span>
                                {' pengguna'}
                            </p>

                            <div className="flex max-w-full flex-wrap items-center justify-center gap-1">
                                {pengguna.links.map((link, index) => {
                                    const isPrevious = index === 0;
                                    const isNext =
                                        index === pengguna.links.length - 1;

                                    if (isPrevious || isNext) {
                                        return (
                                            <Button
                                                key={index}
                                                variant="outline"
                                                size="icon"
                                                className="size-8"
                                                disabled={!link.url}
                                                asChild={!!link.url}
                                            >
                                                {link.url ? (
                                                    <Link
                                                        href={link.url}
                                                        preserveScroll
                                                        preserveState
                                                    >
                                                        {isPrevious ? (
                                                            <ChevronLeft className="size-4" />
                                                        ) : (
                                                            <ChevronRight className="size-4" />
                                                        )}
                                                    </Link>
                                                ) : (
                                                    isPrevious ? (
                                                        <ChevronLeft className="size-4" />
                                                    ) : (
                                                        <ChevronRight className="size-4" />
                                                    )
                                                )}
                                            </Button>
                                        );
                                    }

                                    return (
                                        <Button
                                            key={index}
                                            variant={link.active ? 'default' : 'outline'}
                                            size="icon"
                                            className="size-8 text-xs"
                                            disabled={!link.url}
                                            asChild={!!link.url}
                                        >
                                            {link.url ? (
                                                <Link
                                                    href={link.url}
                                                    preserveScroll
                                                    preserveState
                                                    dangerouslySetInnerHTML={{
                                                        __html: link.label,
                                                    }}
                                                />
                                            ) : (
                                                <span
                                                    dangerouslySetInnerHTML={{
                                                        __html: link.label,
                                                    }}
                                                />
                                            )}
                                        </Button>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Modal Form */}
            <FormPengguna
                open={formOpen}
                onOpenChange={setFormOpen}
                pengguna={selectedUser}
            />

            {/* Modal Delete */}
            <ModalDelete
                open={deleteOpen}
                onOpenChange={setDeleteOpen}
                title="Hapus Pengguna"
                description="Apakah kamu yakin ingin menghapus akun pengguna ini?"
                itemName={deleteUser?.name}
                loading={deleting}
                onConfirm={confirmDelete}
            />
        </>
    );
}
