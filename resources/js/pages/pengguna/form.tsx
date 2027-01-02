
import { useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import { Loader2, UserPlus, Save } from 'lucide-react';

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type Role = 'superadmin' | 'admin' | 'staff';

interface Pengguna {
    id: number;
    name: string;
    email: string;
    role: Role;
}

interface Props {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    pengguna?: Pengguna | null;
}

interface FormData {
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
    role: Role;
}

export default function FormPengguna({
    open,
    onOpenChange,
    pengguna,
}: Props) {
    const isEdit = Boolean(pengguna);

    const form = useForm<FormData>({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
        role: 'staff',
    });

    useEffect(() => {
        if (!open) return;

        form.setData({
            name: pengguna?.name ?? '',
            email: pengguna?.email ?? '',
            password: '',
            password_confirmation: '',
            role: pengguna?.role ?? 'staff',
        });

        form.clearErrors();
    }, [open, pengguna?.id]);

    const handleClose = () => {
        if (form.processing) return;

        onOpenChange(false);
        form.reset();
        form.clearErrors();
    };

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (pengguna) {
            form.put(`/pengguna/${pengguna.id}`, {
                preserveScroll: true,
                onSuccess: () => {
                    onOpenChange(false);
                    form.reset();
                    form.clearErrors();
                },
            });
        } else {
            form.post('/pengguna', {
                preserveScroll: true,
                onSuccess: () => {
                    onOpenChange(false);
                    form.reset();
                    form.clearErrors();
                },
            });
        }
    };

    return (
        <Dialog
            open={open}
            onOpenChange={(value) => {
                if (!value) {
                    handleClose();
                } else {
                    onOpenChange(true);
                }
            }}
        >
            <DialogContent className="flex max-h-[90dvh] flex-col gap-0 overflow-hidden rounded-2xl p-0 sm:max-w-lg">
                <DialogHeader className="shrink-0 border-b p-6 text-left">
                    <DialogTitle className="flex items-center gap-2 text-xl font-semibold tracking-tight">
                        {isEdit ? (
                            <Save className="size-5" />
                        ) : (
                            <UserPlus className="size-5" />
                        )}

                        {isEdit ? 'Edit Pengguna' : 'Tambah Pengguna'}
                    </DialogTitle>

                    <DialogDescription>
                        {isEdit
                            ? 'Perbarui informasi dan hak akses pengguna.'
                            : 'Tambahkan akun pengguna baru ke dalam sistem.'}
                    </DialogDescription>
                </DialogHeader>

                <form
                    onSubmit={handleSubmit}
                    className="flex min-h-0 flex-1 flex-col"
                >
                    <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-6">
                        {/* Nama */}
                        <div className="space-y-2">
                            <Label htmlFor="name">
                                Nama Lengkap
                            </Label>

                            <Input
                                id="name"
                                placeholder="Masukkan nama lengkap"
                                value={form.data.name}
                                onChange={(e) =>
                                    form.setData('name', e.target.value)
                                }
                                disabled={form.processing}
                            />

                            {form.errors.name && (
                                <p className="text-xs text-destructive">
                                    {form.errors.name}
                                </p>
                            )}
                        </div>

                        {/* Email */}
                        <div className="space-y-2">
                            <Label htmlFor="email">
                                Email
                            </Label>

                            <Input
                                id="email"
                                type="email"
                                placeholder="nama@email.com"
                                value={form.data.email}
                                onChange={(e) =>
                                    form.setData('email', e.target.value)
                                }
                                disabled={form.processing}
                            />

                            {form.errors.email && (
                                <p className="text-xs text-destructive">
                                    {form.errors.email}
                                </p>
                            )}
                        </div>

                        {/* Role */}
                        <div className="space-y-2">
                            <Label htmlFor="role">
                                Role Pengguna
                            </Label>

                            <select
                                id="role"
                                value={form.data.role}
                                onChange={(e) =>
                                    form.setData(
                                        'role',
                                        e.target.value as Role,
                                    )
                                }
                                disabled={form.processing}
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <option value="superadmin">
                                    Superadmin
                                </option>

                                <option value="admin">
                                    Admin
                                </option>

                                <option value="staff">
                                    Staff
                                </option>
                            </select>

                            {form.errors.role && (
                                <p className="text-xs text-destructive">
                                    {form.errors.role}
                                </p>
                            )}
                        </div>

                        {/* Password */}
                        <div className="space-y-2">
                            <Label htmlFor="password">
                                Password

                                {isEdit && (
                                    <span className="ml-1 text-muted-foreground">
                                        (Opsional)
                                    </span>
                                )}
                            </Label>

                            <Input
                                id="password"
                                type="password"
                                placeholder={
                                    isEdit
                                        ? 'Kosongkan jika tidak diubah'
                                        : 'Minimal 8 karakter'
                                }
                                value={form.data.password}
                                onChange={(e) =>
                                    form.setData('password', e.target.value)
                                }
                                disabled={form.processing}
                                autoComplete="new-password"
                            />

                            {form.errors.password && (
                                <p className="text-xs text-destructive">
                                    {form.errors.password}
                                </p>
                            )}
                        </div>

                        {/* Konfirmasi Password */}
                        <div className="space-y-2">
                            <Label htmlFor="password_confirmation">
                                Konfirmasi Password
                            </Label>

                            <Input
                                id="password_confirmation"
                                type="password"
                                placeholder="Ulangi password"
                                value={form.data.password_confirmation}
                                onChange={(e) =>
                                    form.setData(
                                        'password_confirmation',
                                        e.target.value,
                                    )
                                }
                                disabled={form.processing}
                                autoComplete="new-password"
                            />

                            {form.errors.password_confirmation && (
                                <p className="text-xs text-destructive">
                                    {form.errors.password_confirmation}
                                </p>
                            )}
                        </div>
                    </div>

                    <DialogFooter className="grid shrink-0 grid-cols-2 gap-3 border-t bg-muted/40 px-6 py-4 sm:grid sm:space-x-0">
                        <Button
                            type="button"
                            variant="outline"
                            className="h-10 rounded-lg"
                            onClick={handleClose}
                            disabled={form.processing}
                        >
                            Batal
                        </Button>

                        <Button
                            type="submit"
                            className="h-10 rounded-lg"
                            disabled={form.processing}
                        >
                            {form.processing ? (
                                <>
                                    <Loader2 className="mr-2 size-4 animate-spin" />
                                    Menyimpan...
                                </>
                            ) : (
                                <>
                                    <Save className="mr-2 size-4" />
                                    {isEdit
                                        ? 'Simpan Perubahan'
                                        : 'Tambah Pengguna'}
                                </>
                            )}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
