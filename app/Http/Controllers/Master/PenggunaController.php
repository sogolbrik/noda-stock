<?php

namespace App\Http\Controllers\Master;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class PenggunaController extends Controller
{
    /**
     * Menampilkan daftar pengguna.
     */
    public function index(Request $request)
    {
        $request->validate([
            'search' => ['nullable', 'string', 'max:255'],
            'role' => ['nullable', Rule::in(['superadmin', 'admin', 'staff'])],
        ]);

        $pengguna = User::query()
            ->select('id', 'name', 'email', 'role', 'created_at')
            ->when($request->filled('search'), function ($query) use ($request) {
                $search = $request->search;

                $query->where(function ($q) use ($search) {
                    $q->where('name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%");
                });
            })
            ->when($request->filled('role'), function ($query) use ($request) {
                $query->where('role', $request->role);
            })
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('pengguna/index', [
            'pengguna' => $pengguna,
            'filters' => $request->only('search', 'role'),

            'statistik' => [
                'total' => User::count(),
                'superadmin' => User::where('role', 'superadmin')->count(),
                'admin' => User::where('role', 'admin')->count(),
                'staff' => User::where('role', 'staff')->count(),
            ],

            'auth_user_id' => $request->user()->id,
        ]);
    }

    /**
     * Menyimpan pengguna baru.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
            'role' => ['required', Rule::in($this->roleYangBoleh($request))],
        ], [
            'name.required' => 'Nama pengguna wajib diisi.',
            'email.required' => 'Email wajib diisi.',
            'email.email' => 'Format email tidak valid.',
            'email.unique' => 'Email sudah digunakan.',
            'password.required' => 'Password wajib diisi.',
            'password.min' => 'Password minimal 8 karakter.',
            'password.confirmed' => 'Konfirmasi password tidak cocok.',
            'role.required' => 'Role wajib dipilih.',
            'role.in' => 'Anda tidak boleh memberikan role tersebut.',
        ]);

        // Password confirmation hanya untuk validasi.
        unset($validated['password_confirmation']);

        User::create($validated);

        return redirect()
            ->route('pengguna.index')
            ->with('success', 'Pengguna berhasil ditambahkan.');
    }

    /**
     * Memperbarui data pengguna.
     */
    public function update(Request $request, User $pengguna)
    {
        $this->pastikanBolehKelola($request, $pengguna);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => [
                'required',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($pengguna->id),
            ],
            'password' => ['nullable', 'string', 'min:8', 'confirmed'],
            'role' => ['required', Rule::in($this->roleYangBoleh($request))],
        ], [
            'name.required' => 'Nama pengguna wajib diisi.',
            'email.required' => 'Email wajib diisi.',
            'email.email' => 'Format email tidak valid.',
            'email.unique' => 'Email sudah digunakan.',
            'password.min' => 'Password minimal 8 karakter.',
            'password.confirmed' => 'Konfirmasi password tidak cocok.',
            'role.required' => 'Role wajib dipilih.',
            'role.in' => 'Anda tidak boleh memberikan role tersebut.',
        ]);

        // Password confirmation tidak disimpan.
        unset($validated['password_confirmation']);

        // Password hanya diperbarui jika diisi.
        if (blank($validated['password'] ?? null)) {
            unset($validated['password']);
        }

        // Mencegah superadmin terakhir kehilangan role.
        if (
            $pengguna->role === 'superadmin' &&
            $validated['role'] !== 'superadmin' &&
            User::where('role', 'superadmin')->count() <= 1
        ) {
            return back()->with(
                'error',
                'Superadmin terakhir tidak dapat diturunkan role-nya.'
            );
        }

        $pengguna->update($validated);

        return redirect()
            ->route('pengguna.index')
            ->with('success', 'Data pengguna berhasil diperbarui.');
    }

    /**
     * Menghapus pengguna.
     */
    public function destroy(Request $request, User $pengguna)
    {
        $this->pastikanBolehKelola($request, $pengguna);

        // Pengguna tidak boleh menghapus akunnya sendiri.
        if ($pengguna->id === $request->user()->id) {
            return back()->with(
                'error',
                'Anda tidak dapat menghapus akun yang sedang digunakan.'
            );
        }

        // Mencegah penghapusan superadmin terakhir.
        if (
            $pengguna->role === 'superadmin' &&
            User::where('role', 'superadmin')->count() <= 1
        ) {
            return back()->with(
                'error',
                'Superadmin terakhir tidak dapat dihapus.'
            );
        }

        $pengguna->delete();

        return redirect()
            ->route('pengguna.index')
            ->with('success', 'Pengguna berhasil dihapus.');
    }

    /** Superadmin boleh memberi semua role, admin hanya staff. */
    private function roleYangBoleh(Request $request): array
    {
        return $request->user()->role === 'superadmin'
            ? ['superadmin', 'admin', 'staff']
            : ['staff'];
    }

    /** Admin hanya boleh mengubah/menghapus akun staff. */
    private function pastikanBolehKelola(Request $request, User $target): void
    {
        abort_unless(
            $request->user()->role === 'superadmin' || $target->role === 'staff',
            403,
            'Admin hanya dapat mengelola akun staff.'
        );
    }
}
