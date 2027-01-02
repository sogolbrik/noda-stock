import { usePage } from '@inertiajs/react';

export type Role = 'superadmin' | 'admin' | 'staff';

export function useRole() {
    const { auth } = usePage().props as unknown as {
        auth: { user: { role: Role } };
    };
    const role = auth.user.role;

    return {
        role,
        isSuperadmin: role === 'superadmin',
        canManage: role === 'superadmin' || role === 'admin',
    };
}
