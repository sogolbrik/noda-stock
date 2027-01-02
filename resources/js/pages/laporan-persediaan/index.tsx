import { Head, Link, router } from '@inertiajs/react';
import { AlertTriangle, Boxes, ClipboardList, Download, Package, Search, Wallet, X } from 'lucide-react';
import { useState } from 'react';
import { useRole } from '@/hooks/use-role';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface Baris {
    id: number;
    kode_produk: string;
    nama: string;
    kategori: string;
    satuan: string;
    stok_awal: number;
    masuk: number;
    keluar: number;
    stok_akhir: number;
    stok_minimum: number;
    harga_beli: number;
    nilai: number;
    status: 'aman' | 'menipis' | 'habis';
}

interface Filters {
    search: string;
    kategori_id: string | number;
    status: string;
    tanggal_awal: string;
    tanggal_akhir: string;
}

interface Props {
    produk: {
        data: Baris[];
        links: { url: string | null; label: string; active: boolean }[];
        current_page: number;
        last_page: number;
        total: number;
    };
    kategori: { id: number; nama: string }[];
    filters: Filters;
    ringkasan: {
        total_produk: number;
        total_stok: number;
        total_masuk: number;
        total_keluar: number;
        nilai_persediaan: number;
        stok_menipis: number;
        stok_habis: number;
    };
}

const formatAngka = (value: number) => value.toLocaleString('id-ID');

const formatRupiah = (value: number) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(value);

const statusStyle = {
    aman: { label: 'Aman', className: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400' },
    menipis: { label: 'Menipis', className: 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400' },
    habis: { label: 'Habis', className: 'border-destructive/30 bg-destructive/10 text-destructive' },
};

export default function Index({ produk, kategori, filters, ringkasan }: Props) {
    const { canManage } = useRole();
    const [form, setForm] = useState<Filters>(filters);

    const updateForm = (field: keyof Filters, value: string) => setForm({ ...form, [field]: value });

    // Menerapkan filter laporan.
    const handleFilter = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        router.get('/laporan-persediaan', { ...form }, { preserveState: true, preserveScroll: true, replace: true });
    };

    // Menghapus seluruh filter.
    const resetFilter = () => router.get('/laporan-persediaan', {}, { preserveState: false, replace: true });

    const exportUrl = `/laporan-persediaan/export?${new URLSearchParams(Object.entries(filters).map(([key, value]) => [key, String(value)]))}`;

    const statistik = [
        { judul: 'Total Produk', nilai: formatAngka(ringkasan.total_produk), catatan: `${formatAngka(ringkasan.total_stok)} total stok akhir`, Icon: Package },
        { judul: 'Nilai Persediaan', nilai: formatRupiah(ringkasan.nilai_persediaan), catatan: 'Berdasarkan harga beli saat ini', Icon: Wallet },
        { judul: 'Mutasi Periode', nilai: `+${formatAngka(ringkasan.total_masuk)} / -${formatAngka(ringkasan.total_keluar)}`, catatan: 'Barang masuk dan keluar', Icon: Boxes },
        { judul: 'Perlu Restok', nilai: formatAngka(ringkasan.stok_menipis + ringkasan.stok_habis), catatan: `${ringkasan.stok_menipis} menipis, ${ringkasan.stok_habis} habis`, Icon: AlertTriangle },
    ];

    const selectClass = 'h-10 w-full rounded-md border border-input bg-background px-3 text-sm';

    return (
        <>
            <Head title="Laporan Persediaan" />

            <div className="space-y-6 p-6">
                {/* Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">Laporan Persediaan</h1>
                        <p className="mt-1 text-sm text-muted-foreground">Rekap pergerakan dan nilai stok produk per periode.</p>
                    </div>

                    {canManage && (
                        <Button variant="outline" asChild>
                            <a href={exportUrl}><Download className="mr-2 size-4" />Export CSV</a>
                        </Button>
                    )}
                </div>

                {/* Statistik */}
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {statistik.map(({ judul, nilai, catatan, Icon }) => (
                        <div key={judul} className="rounded-xl border bg-background p-5">
                            <div className="flex items-center justify-between">
                                <p className="text-sm text-muted-foreground">{judul}</p>
                                <Icon className="size-5 text-muted-foreground" />
                            </div>
                            <p className="mt-3 text-2xl font-semibold tabular-nums">{nilai}</p>
                            <p className="mt-1 text-xs text-muted-foreground">{catatan}</p>
                        </div>
                    ))}
                </div>

                {/* Filter */}
                <form onSubmit={handleFilter} className="space-y-4 rounded-xl border bg-background p-5">
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Pencarian</label>
                            <Input value={form.search} onChange={(e) => updateForm('search', e.target.value)} placeholder="Nama atau kode produk..." />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">Kategori</label>
                            <select value={form.kategori_id} onChange={(e) => updateForm('kategori_id', e.target.value)} className={selectClass}>
                                <option value="">Semua kategori</option>
                                {kategori.map((item) => <option key={item.id} value={item.id}>{item.nama}</option>)}
                            </select>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">Status Stok</label>
                            <select value={form.status} onChange={(e) => updateForm('status', e.target.value)} className={selectClass}>
                                <option value="">Semua status</option>
                                <option value="aman">Aman</option>
                                <option value="menipis">Menipis</option>
                                <option value="habis">Habis</option>
                            </select>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">Tanggal Awal</label>
                            <Input type="date" value={form.tanggal_awal} max={form.tanggal_akhir || undefined} onChange={(e) => updateForm('tanggal_awal', e.target.value)} />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">Tanggal Akhir</label>
                            <Input type="date" value={form.tanggal_akhir} min={form.tanggal_awal || undefined} onChange={(e) => updateForm('tanggal_akhir', e.target.value)} />
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <Button type="submit"><Search className="mr-2 size-4" />Terapkan Filter</Button>
                        <Button type="button" variant="outline" onClick={resetFilter}><X className="mr-2 size-4" />Reset</Button>
                    </div>
                </form>

                {/* Tabel Laporan */}
                <div className="overflow-hidden rounded-xl border bg-background">
                    <div className="border-b px-5 py-4">
                        <h2 className="font-semibold">Daftar Persediaan</h2>
                        <p className="text-sm text-muted-foreground">{formatAngka(produk.total)} produk ditemukan.</p>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-240 text-sm">
                            <thead className="bg-muted/40 text-muted-foreground">
                                <tr className="border-b">
                                    <th className="px-5 py-3 text-left font-medium">Produk</th>
                                    <th className="px-5 py-3 text-left font-medium">Kategori</th>
                                    <th className="px-5 py-3 text-right font-medium">Stok Awal</th>
                                    <th className="px-5 py-3 text-right font-medium">Masuk</th>
                                    <th className="px-5 py-3 text-right font-medium">Keluar</th>
                                    <th className="px-5 py-3 text-right font-medium">Stok Akhir</th>
                                    <th className="px-5 py-3 text-right font-medium">Harga Beli</th>
                                    <th className="px-5 py-3 text-right font-medium">Nilai</th>
                                    <th className="px-5 py-3 text-left font-medium">Status</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y">
                                {produk.data.length > 0 ? produk.data.map((item) => (
                                    <tr key={item.id} className="hover:bg-muted/30">
                                        <td className="px-5 py-4">
                                            <p className="font-medium">{item.nama}</p>
                                            <p className="mt-1 font-mono text-xs text-muted-foreground">{item.kode_produk}</p>
                                        </td>
                                        <td className="px-5 py-4">{item.kategori}</td>
                                        <td className="px-5 py-4 text-right tabular-nums">{formatAngka(item.stok_awal)}</td>
                                        <td className="px-5 py-4 text-right tabular-nums">{formatAngka(item.masuk)}</td>
                                        <td className="px-5 py-4 text-right tabular-nums">{formatAngka(item.keluar)}</td>
                                        <td className="whitespace-nowrap px-5 py-4 text-right font-medium tabular-nums">{formatAngka(item.stok_akhir)} {item.satuan}</td>
                                        <td className="whitespace-nowrap px-5 py-4 text-right tabular-nums">{formatRupiah(item.harga_beli)}</td>
                                        <td className="whitespace-nowrap px-5 py-4 text-right font-medium tabular-nums">{formatRupiah(item.nilai)}</td>
                                        <td className="px-5 py-4">
                                            <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${statusStyle[item.status].className}`}>{statusStyle[item.status].label}</span>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan={9} className="px-5 py-12 text-center">
                                            <ClipboardList className="mx-auto size-8 text-muted-foreground" />
                                            <p className="mt-3 font-medium">Data tidak ditemukan</p>
                                            <p className="mt-1 text-sm text-muted-foreground">Tidak ada produk yang sesuai dengan filter.</p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    <div className="flex flex-col justify-between gap-3 border-t px-5 py-4 sm:flex-row sm:items-center">
                        <p className="text-sm text-muted-foreground">Halaman {produk.current_page} dari {produk.last_page}</p>
                        <div className="flex flex-wrap gap-1">
                            {produk.links.map((link, index) => (
                                <Link key={index} href={link.url ?? '#'} preserveScroll className={`rounded-md border px-3 py-1.5 text-sm transition-colors ${link.active ? 'border-primary bg-primary text-primary-foreground' : 'border-border hover:bg-muted'} ${!link.url ? 'pointer-events-none opacity-40' : ''}`} dangerouslySetInnerHTML={{ __html: link.label }} />
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

Index.layout = {
    breadcrumbs: [{ title: 'Laporan Persediaan', href: '/laporan-persediaan' }],
};