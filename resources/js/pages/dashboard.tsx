import { Head, Link } from '@inertiajs/react';
import { dashboard } from '@/routes';
import { useRole } from '@/hooks/use-role';

interface Props {
    ringkasan: {
        nilai_persediaan: number;
        total_produk: number;
        total_kategori: number;
        total_supplier: number;
        total_unit: number;
        total_restok: number;
    };
    mingguan: { tanggal: string; masuk: number; keluar: number }[];
    perlu_restok: { id: number; nama: string; satuan: string; stok: number; stok_minimum: number }[];
    aktivitas: {
        id: number;
        jenis_transaksi: 'masuk' | 'keluar';
        aksi: 'dibuat' | 'dibatalkan';
        jumlah: number;
        created_at: string;
        produk: { nama: string } | null;
        user: { name: string } | null;
    }[];
    kategori: { nama: string; nilai: number }[];
    pengguna: { role: string; total: number }[];
}

const rupiah = (n: number) => 'Rp' + n.toLocaleString('id-ID');
const angka = (n: number) => n.toLocaleString('id-ID');
const tanggal = (value: string, options: Intl.DateTimeFormatOptions) => new Date(value).toLocaleString('id-ID', options);
const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
const card = 'rounded-2xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-950';
const list = 'mt-2 divide-y divide-neutral-100 text-sm dark:divide-neutral-900';
const title = 'text-sm text-neutral-500';
const empty = 'py-4 text-sm text-neutral-500';

export default function Dashboard({ ringkasan, mingguan, perlu_restok, aktivitas, kategori, pengguna }: Props) {
    const { canManage } = useRole();
    const peak = Math.max(1, ...mingguan.flatMap((d) => [d.masuk, d.keluar]));
    const periode = [mingguan[0], mingguan[mingguan.length - 1]].map((d) => tanggal(d.tanggal, { day: 'numeric', month: 'short' })).join(' sampai ');
    const tinggi = (n: number) => `${(Math.max(n, 0) / peak) * 100}%`;

    return (
        <>
            <Head title="Dashboard" />
            <div className="grid flex-1 auto-rows-min gap-3 p-4 md:grid-cols-2 md:p-6 lg:grid-cols-4">
                <section className={`${card} md:col-span-2`}>
                    <h2 className={title}>Nilai persediaan</h2>
                    <p className="mt-3 text-4xl font-light tracking-tight tabular-nums sm:text-5xl">{rupiah(ringkasan.nilai_persediaan)}</p>
                </section>
                {[
                    ['Produk', ringkasan.total_produk, `${ringkasan.total_kategori} kategori, ${ringkasan.total_supplier} supplier`],
                    ['Total unit', ringkasan.total_unit, `${ringkasan.total_restok} produk perlu restok`],
                ].map(([label, value, note]) => (
                    <section key={label} className={card}>
                        <h2 className={title}>{label}</h2>
                        <p className="mt-3 text-4xl font-light tabular-nums">{angka(Number(value))}</p>
                        <p className="mt-2 text-xs text-neutral-500">{note}</p>
                    </section>
                ))}

                <section className={`${card} flex flex-col md:col-span-2 lg:col-span-3`}>
                    <div className="flex flex-wrap justify-between gap-2">
                        <h2 className={title}>Stok masuk dan keluar, {periode}</h2>
                        <p className="flex items-center gap-3 text-xs">
                            <span className="size-2 bg-current" /> Masuk {angka(sum(mingguan.map((d) => d.masuk)))}
                            <span className="size-2 border border-current" /> Keluar {angka(sum(mingguan.map((d) => d.keluar)))}
                        </p>
                    </div>
                    <div className="mt-6 flex min-h-48 flex-1 gap-2">
                        {mingguan.map((d) => (
                            <div key={d.tanggal} className="flex flex-1 flex-col items-center gap-2">
                                <div className="flex w-full flex-1 items-end justify-center gap-1">
                                    <div title={`Masuk ${d.masuk}`} className={`w-3 rounded-t-sm bg-current ${d.masuk > 0 ? '' : 'invisible'}`} style={{ height: tinggi(d.masuk) }} />
                                    <div title={`Keluar ${d.keluar}`} className={`w-3 rounded-t-sm border border-current ${d.keluar > 0 ? '' : 'invisible'}`} style={{ height: tinggi(d.keluar) }} />
                                </div>
                                <span className="text-xs text-neutral-500">{tanggal(d.tanggal, { weekday: 'short' })}</span>
                            </div>
                        ))}
                    </div>
                </section>

                <section className="rounded-2xl bg-neutral-950 p-5 text-white md:col-span-2 lg:col-span-1 dark:bg-white dark:text-neutral-950">
                    <h2 className="text-sm opacity-60">Perlu restok</h2>
                    <ul className="mt-2 divide-y divide-current/15 text-sm">
                        {perlu_restok.map((p) => (
                            <li key={p.id} className="py-4">
                                <div className="flex justify-between gap-2"><span>{p.nama}</span><span className="tabular-nums">{p.stok}/{p.stok_minimum}</span></div>
                                <div className="mt-2 h-px bg-current/20"><div className="h-px bg-current" style={{ width: `${(p.stok / Math.max(p.stok_minimum, 1)) * 100}%` }} /></div>
                            </li>
                        ))}
                    </ul>
                    {perlu_restok.length === 0 && <p className="py-4 text-sm opacity-60">Semua stok aman.</p>}
                </section>

                <section className={`${card} md:col-span-2`}>
                    <div className="flex justify-between gap-2">
                        <h2 className={title}>Riwayat stok terbaru</h2>
                        <Link href="/riwayat-stok" className="text-xs underline underline-offset-4">Lihat semua</Link>
                    </div>
                    <ul className={list}>
                        {aktivitas.map((a) => (
                            <li key={a.id} className="flex justify-between gap-3 py-3">
                                <span>
                                    {a.produk?.nama ?? '-'}
                                    <span className="block text-xs text-neutral-500">
                                        {a.user?.name ?? '-'}, {tanggal(a.created_at, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}{a.aksi === 'dibatalkan' && ', pembatalan'}
                                    </span>
                                </span>
                                <span className="tabular-nums">{a.jenis_transaksi === 'masuk' ? '+' : '−'}{angka(a.jumlah)}</span>
                            </li>
                        ))}
                    </ul>
                    {aktivitas.length === 0 && <p className={empty}>Belum ada perubahan stok.</p>}
                </section>

                <section className={card}>
                    <h2 className={title}>Nilai per kategori</h2>
                    <ul className="mt-4 space-y-4 text-sm">
                        {kategori.map((c) => {
                            const share = Math.round((c.nilai / Math.max(ringkasan.nilai_persediaan, 1)) * 100);
                            return (
                                <li key={c.nama}>
                                    <div className="mb-2 flex justify-between gap-2"><span>{c.nama}</span><span className="text-neutral-500">{share}%</span></div>
                                    <div className="h-px bg-neutral-200 dark:bg-neutral-800"><div className="h-px bg-current" style={{ width: `${share}%` }} /></div>
                                </li>
                            );
                        })}
                    </ul>
                    {kategori.length === 0 && <p className={empty}>Belum ada produk.</p>}
                </section>

                {canManage && (
                    <section className={card}>
                        <h2 className={title}>Pengguna</h2>
                        <ul className={list}>
                            {pengguna.map((u) => (
                                <li key={u.role} className="flex justify-between py-3"><span>{u.role}</span><span className="tabular-nums">{u.total}</span></li>
                            ))}
                        </ul>
                    </section>
                )}
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [{ title: 'Dashboard', href: dashboard() }],
};