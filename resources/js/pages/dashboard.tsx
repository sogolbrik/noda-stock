import { Head } from '@inertiajs/react';
import { dashboard } from '@/routes';

// Data dummy. Nanti ganti dengan props dari controller Laravel.
const products = [
    { name: 'Mouse Wireless', category: 'Elektronik', price: 85000, stock: 42, min: 15 },
    { name: 'Kabel HDMI 2 m', category: 'Elektronik', price: 45000, stock: 8, min: 20 },
    { name: 'Kertas A4 80 gsm', category: 'Alat Tulis', price: 52000, stock: 120, min: 40 },
    { name: 'Kardus 30×20', category: 'Kemasan', price: 3500, stock: 60, min: 100 },
];
const week = [
    { day: 'Sen', in: 40, out: 22 },
    { day: 'Sel', in: 15, out: 31 },
    { day: 'Rab', in: 62, out: 28 },
    { day: 'Kam', in: 8, out: 45 },
    { day: 'Jum', in: 35, out: 38 },
    { day: 'Sab', in: 20, out: 17 },
    { day: 'Min', in: 50, out: 12 },
];
const activity = [
    { product: 'Kabel HDMI 2 m', qty: -12, user: 'Sari', time: 'Hari ini, 09.15' },
    { product: 'Kertas A4 80 gsm', qty: 50, user: 'Sari', time: 'Kemarin, 14.02' },
    { product: 'Mouse Wireless', qty: -5, user: 'Budi', time: 'Kemarin, 10.30' },
    { product: 'Kardus 30×20', qty: -40, user: 'Sari', time: '26 Des, 16.45' },
];
const team = [['Admin', 1], ['Staf gudang', 3], ['Manajer', 1]] as const;
const supplierCount = 2;

const rupiah = (n: number) => 'Rp' + n.toLocaleString('id-ID');
const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
const card = 'rounded-2xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-950';
const list = 'mt-2 divide-y divide-neutral-100 text-sm dark:divide-neutral-900';
const title = 'text-sm text-neutral-500';

export default function Dashboard() {
    const total = sum(products.map((p) => p.stock * p.price));
    const low = products.filter((p) => p.stock <= p.min);
    const peak = Math.max(...week.flatMap((d) => [d.in, d.out]));
    const categories = [...new Set(products.map((p) => p.category))];

    return (
        <>
            <Head title="Dashboard" />
            <div className="grid flex-1 auto-rows-min gap-3 p-4 md:grid-cols-2 md:p-6 lg:grid-cols-4">
                <section className={`${card} md:col-span-2`}>
                    <h2 className={title}>Nilai persediaan</h2>
                    <p className="mt-3 text-4xl font-light tracking-tight tabular-nums sm:text-5xl">{rupiah(total)}</p>
                </section>
                {[
                    ['Produk', products.length, `${categories.length} kategori, ${supplierCount} supplier`],
                    ['Total unit', sum(products.map((p) => p.stock)), `${low.length} produk perlu restok`],
                ].map(([label, value, note]) => (
                    <section key={label} className={card}>
                        <h2 className={title}>{label}</h2>
                        <p className="mt-3 text-4xl font-light tabular-nums">{value}</p>
                        <p className="mt-2 text-xs text-neutral-500">{note}</p>
                    </section>
                ))}

                <section className={`${card} flex flex-col md:col-span-2 lg:col-span-3`}>
                    <div className="flex flex-wrap justify-between gap-2">
                        <h2 className={title}>Stok masuk dan keluar, 7 hari</h2>
                        <p className="flex items-center gap-3 text-xs">
                            <span className="size-2 bg-current" /> Masuk {sum(week.map((d) => d.in))}
                            <span className="size-2 border border-current" /> Keluar {sum(week.map((d) => d.out))}
                        </p>
                    </div>
                    <div className="mt-6 flex min-h-48 flex-1 gap-2">
                        {week.map((d) => (
                            <div key={d.day} className="flex flex-1 flex-col items-center gap-2">
                                <div className="flex w-full flex-1 items-end justify-center gap-1">
                                    <div title={`Masuk ${d.in}`} className="w-3 rounded-t-sm bg-current" style={{ height: `${(d.in / peak) * 100}%` }} />
                                    <div title={`Keluar ${d.out}`} className="w-3 rounded-t-sm border border-current" style={{ height: `${(d.out / peak) * 100}%` }} />
                                </div>
                                <span className="text-xs text-neutral-500">{d.day}</span>
                            </div>
                        ))}
                    </div>
                </section>

                <section className="rounded-2xl bg-neutral-950 p-5 text-white md:col-span-2 lg:col-span-1 dark:bg-white dark:text-neutral-950">
                    <h2 className="text-sm opacity-60">Perlu restok</h2>
                    <ul className="mt-2 divide-y divide-current/15 text-sm">
                        {low.map((p) => (
                            <li key={p.name} className="py-4">
                                <div className="flex justify-between gap-2"><span>{p.name}</span><span className="tabular-nums">{p.stock}/{p.min}</span></div>
                                <div className="mt-2 h-px bg-current/20"><div className="h-px bg-current" style={{ width: `${(p.stock / p.min) * 100}%` }} /></div>
                            </li>
                        ))}
                    </ul>
                </section>

                <section className={`${card} md:col-span-2`}>
                    <h2 className={title}>Riwayat stok terbaru</h2>
                    <ul className={list}>
                        {activity.map((a) => (
                            <li key={a.product + a.time} className="flex justify-between gap-3 py-3">
                                <span>{a.product}<span className="block text-xs text-neutral-500">{a.user}, {a.time}</span></span>
                                <span className="tabular-nums">{a.qty > 0 ? `+${a.qty}` : `−${-a.qty}`}</span>
                            </li>
                        ))}
                    </ul>
                </section>

                <section className={card}>
                    <h2 className={title}>Nilai per kategori</h2>
                    <ul className="mt-4 space-y-4 text-sm">
                        {categories.map((c) => {
                            const share = Math.round((sum(products.filter((p) => p.category === c).map((p) => p.stock * p.price)) / total) * 100);
                            return (
                                <li key={c}>
                                    <div className="mb-2 flex justify-between"><span>{c}</span><span className="text-neutral-500">{share}%</span></div>
                                    <div className="h-px bg-neutral-200 dark:bg-neutral-800"><div className="h-px bg-current" style={{ width: `${share}%` }} /></div>
                                </li>
                            );
                        })}
                    </ul>
                </section>

                <section className={card}>
                    <h2 className={title}>Pengguna</h2>
                    <ul className={list}>
                        {team.map(([role, count]) => (
                            <li key={role} className="flex justify-between py-3"><span>{role}</span><span className="tabular-nums">{count}</span></li>
                        ))}
                    </ul>
                </section>
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [{ title: 'Dashboard', href: dashboard() }],
};