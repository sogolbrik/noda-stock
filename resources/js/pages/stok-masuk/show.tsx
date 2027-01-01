import { Head, Link } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowDownToLine,
    CalendarDays,
    Truck,
    User,
    Ban,
    History,
    CheckCircle2,
} from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import ModalPembatalan from '@/components/modal-pembatalan';

interface Detail {
    id: number;
    jumlah: number;
    harga_beli: string;
    subtotal: string;
    produk: {
        id: number;
        kode_produk: string;
        nama: string;
        satuan: string;
    };
}

interface AuditUser {
    id: number;
    name: string;
}

interface Audit {
    id: number;
    aksi: string;
    alasan: string | null;
    data_lama: Record<string, unknown> | null;
    data_baru: Record<string, unknown> | null;
    created_at: string;
    pengguna: AuditUser;
}

interface StokMasuk {
    id: number;
    kode_transaksi: string;
    tanggal: string;
    keterangan: string | null;
    status: 'aktif' | 'dibatalkan';
    cancelled_at: string | null;
    dibatalkan_oleh: number | null;
    supplier: {
        nama: string;
        perusahaan: string | null;
        email: string | null;
        telepon: string | null;
        alamat: string | null;
    };
    user: {
        name: string;
    };
    pembatal: AuditUser | null;
    details: Detail[];
    riwayat: Audit[];
}

interface Props {
    stokMasuk: StokMasuk;
    total: string | number;
}

const formatRupiah = (value: string | number) =>
    new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(Number(value));

const formatTanggal = (value: string) =>
    new Intl.DateTimeFormat('id-ID', {
        dateStyle: 'long',
    }).format(new Date(value));

const formatTanggalWaktu = (value: string) =>
    new Intl.DateTimeFormat('id-ID', {
        dateStyle: 'long',
        timeStyle: 'short',
    }).format(new Date(value));

export default function Show({ stokMasuk, total }: Props) {
    const [showCancelModal, setShowCancelModal] = useState(false);

    const isCancelled = stokMasuk.status === 'dibatalkan';

    return (
        <>
            <Head title={stokMasuk.kode_transaksi} />

            <div className="space-y-6 p-6">
                {/* Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-4">
                        <Button variant="outline" size="icon" asChild>
                            <Link href="/stok-masuk">
                                <ArrowLeft className="size-4" />
                            </Link>
                        </Button>

                        <div>
                            <div className="flex flex-wrap items-center gap-2">
                                <h1 className="text-2xl font-semibold tracking-tight">
                                    Detail Stok Masuk
                                </h1>

                                {isCancelled ? (
                                    <span className="inline-flex items-center gap-1 rounded-full border border-destructive/30 bg-destructive/10 px-2.5 py-1 text-xs font-medium text-destructive">
                                        <Ban className="size-3" />
                                        Dibatalkan
                                    </span>
                                ) : (
                                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                                        <CheckCircle2 className="size-3" />
                                        Aktif
                                    </span>
                                )}
                            </div>

                            <p className="mt-1 font-mono text-sm text-muted-foreground">
                                {stokMasuk.kode_transaksi}
                            </p>
                        </div>
                    </div>

                    {!isCancelled && (
                        <Button
                            type="button"
                            variant="destructive"
                            onClick={() => setShowCancelModal(true)}
                        >
                            <Ban className="mr-2 size-4" />
                            Batalkan Transaksi
                        </Button>
                    )}
                </div>

                {/* Informasi Pembatalan */}
                {isCancelled && (
                    <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-5">
                        <div className="flex items-start gap-3">
                            <div className="rounded-lg border border-destructive/30 p-2 text-destructive">
                                <Ban className="size-5" />
                            </div>

                            <div className="min-w-0">
                                <h2 className="font-semibold text-destructive">
                                    Transaksi Telah Dibatalkan
                                </h2>

                                <p className="mt-1 text-sm text-muted-foreground">
                                    Transaksi ini sudah dibatalkan. Stok dari
                                    transaksi tersebut telah dikurangi kembali.
                                    Data transaksi hanya dapat dilihat sebagai
                                    riwayat dan tidak dapat diubah.
                                </p>

                                <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                                    <div>
                                        <p className="text-muted-foreground">
                                            Dibatalkan Oleh
                                        </p>

                                        <p className="mt-1 font-medium">
                                            {stokMasuk.pembatal?.name ?? '-'}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-muted-foreground">
                                            Waktu Pembatalan
                                        </p>

                                        <p className="mt-1 font-medium">
                                            {stokMasuk.cancelled_at
                                                ? formatTanggalWaktu(
                                                    stokMasuk.cancelled_at,
                                                )
                                                : '-'}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Informasi Transaksi dan Supplier */}
                <div className="grid gap-4 lg:grid-cols-2">
                    <div className="rounded-xl border bg-background">
                        <div className="flex items-center gap-3 border-b px-5 py-4">
                            <div className="rounded-lg border p-2 text-muted-foreground">
                                <ArrowDownToLine className="size-5" />
                            </div>

                            <h2 className="font-semibold">
                                Informasi Transaksi
                            </h2>
                        </div>

                        <div className="space-y-4 p-5 text-sm">
                            <div>
                                <p className="text-muted-foreground">
                                    Kode Transaksi
                                </p>

                                <p className="mt-1 font-mono font-medium">
                                    {stokMasuk.kode_transaksi}
                                </p>
                            </div>

                            <div>
                                <div className="flex items-center gap-2 text-muted-foreground">
                                    <CalendarDays className="size-4" />
                                    Tanggal
                                </div>

                                <p className="mt-1 font-medium">
                                    {formatTanggal(stokMasuk.tanggal)}
                                </p>
                            </div>

                            <div>
                                <div className="flex items-center gap-2 text-muted-foreground">
                                    <User className="size-4" />
                                    Dicatat Oleh
                                </div>

                                <p className="mt-1 font-medium">
                                    {stokMasuk.user.name}
                                </p>
                            </div>

                            <div>
                                <p className="text-muted-foreground">
                                    Keterangan
                                </p>

                                <p className="mt-1">
                                    {stokMasuk.keterangan || '-'}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="rounded-xl border bg-background">
                        <div className="flex items-center gap-3 border-b px-5 py-4">
                            <div className="rounded-lg border p-2 text-muted-foreground">
                                <Truck className="size-5" />
                            </div>

                            <h2 className="font-semibold">
                                Informasi Supplier
                            </h2>
                        </div>

                        <div className="space-y-4 p-5 text-sm">
                            <div>
                                <p className="text-muted-foreground">
                                    Nama Supplier
                                </p>

                                <p className="mt-1 font-medium">
                                    {stokMasuk.supplier.nama}
                                </p>
                            </div>

                            <div>
                                <p className="text-muted-foreground">
                                    Perusahaan
                                </p>

                                <p className="mt-1">
                                    {stokMasuk.supplier.perusahaan || '-'}
                                </p>
                            </div>

                            <div>
                                <p className="text-muted-foreground">Email</p>

                                <p className="mt-1">
                                    {stokMasuk.supplier.email || '-'}
                                </p>
                            </div>

                            <div>
                                <p className="text-muted-foreground">
                                    Telepon
                                </p>

                                <p className="mt-1">
                                    {stokMasuk.supplier.telepon || '-'}
                                </p>
                            </div>

                            <div>
                                <p className="text-muted-foreground">
                                    Alamat
                                </p>

                                <p className="mt-1">
                                    {stokMasuk.supplier.alamat || '-'}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Detail Produk */}
                <div className="overflow-hidden rounded-xl border bg-background">
                    <div className="border-b px-5 py-4">
                        <h2 className="font-semibold">Detail Produk</h2>

                        <p className="text-sm text-muted-foreground">
                            {stokMasuk.details.length} jenis produk
                        </p>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-muted/40 text-muted-foreground">
                                <tr className="border-b">
                                    <th className="px-5 py-3 text-left font-medium">
                                        #
                                    </th>

                                    <th className="px-5 py-3 text-left font-medium">
                                        Produk
                                    </th>

                                    <th className="px-5 py-3 text-center font-medium">
                                        Jumlah
                                    </th>

                                    <th className="px-5 py-3 text-right font-medium">
                                        Harga Beli
                                    </th>

                                    <th className="px-5 py-3 text-right font-medium">
                                        Subtotal
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y">
                                {stokMasuk.details.map((item, index) => (
                                    <tr key={item.id}>
                                        <td className="px-5 py-4 text-muted-foreground">
                                            {index + 1}
                                        </td>

                                        <td className="px-5 py-4">
                                            <p className="font-medium">
                                                {item.produk.nama}
                                            </p>

                                            <p className="font-mono text-xs text-muted-foreground">
                                                {item.produk.kode_produk}
                                            </p>
                                        </td>

                                        <td className="px-5 py-4 text-center">
                                            {item.jumlah}{' '}
                                            <span className="text-muted-foreground">
                                                {item.produk.satuan}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4 text-right">
                                            {formatRupiah(item.harga_beli)}
                                        </td>

                                        <td className="px-5 py-4 text-right font-medium">
                                            {formatRupiah(item.subtotal)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="flex justify-end border-t px-5 py-5">
                        <div className="w-full space-y-3 sm:max-w-xs">
                            <div className="flex justify-between text-sm text-muted-foreground">
                                <span>Jenis produk</span>
                                <span>{stokMasuk.details.length}</span>
                            </div>

                            <div className="flex justify-between text-sm text-muted-foreground">
                                <span>Total barang</span>

                                <span>
                                    {stokMasuk.details.reduce(
                                        (sum, item) => sum + item.jumlah,
                                        0,
                                    )}
                                </span>
                            </div>

                            <div className="border-t" />

                            <div className="flex justify-between">
                                <span className="font-semibold">
                                    Total Pembelian
                                </span>

                                <span className="text-xl font-semibold">
                                    {formatRupiah(total)}
                                </span>
                            </div>

                            {isCancelled && (
                                <p className="text-xs text-muted-foreground">
                                    Nilai di atas merupakan nilai historis
                                    transaksi, bukan nilai stok aktif.
                                </p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Riwayat Aktivitas */}
                <div className="overflow-hidden rounded-xl border bg-background">
                    <div className="flex items-center gap-3 border-b px-5 py-4">
                        <div className="rounded-lg border p-2 text-muted-foreground">
                            <History className="size-5" />
                        </div>

                        <div>
                            <h2 className="font-semibold">
                                Riwayat Aktivitas
                            </h2>

                            <p className="text-sm text-muted-foreground">
                                Catatan aktivitas transaksi.
                            </p>
                        </div>
                    </div>

                    <div className="space-y-0 p-5">
                        {stokMasuk.riwayat.length > 0 ? (
                            stokMasuk.riwayat.map((audit, index) => (
                                <div
                                    key={audit.id}
                                    className="relative flex gap-4 pb-6 last:pb-0"
                                >
                                    <div className="relative flex flex-col items-center">
                                        <div className="z-10 flex size-9 shrink-0 items-center justify-center rounded-full border bg-background">
                                            {audit.aksi === 'dibatalkan' ? (
                                                <Ban className="size-4 text-destructive" />
                                            ) : (
                                                <CheckCircle2 className="size-4 text-emerald-600" />
                                            )}
                                        </div>

                                        {index !==
                                            stokMasuk.riwayat.length - 1 && (
                                                <div className="absolute top-9 h-full w-px bg-border" />
                                            )}
                                    </div>

                                    <div className="min-w-0 flex-1">
                                        <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-center">
                                            <p className="font-medium">
                                                {audit.aksi === 'dibuat'
                                                    ? 'Transaksi dibuat'
                                                    : audit.aksi ===
                                                        'dibatalkan'
                                                        ? 'Transaksi dibatalkan'
                                                        : audit.aksi}
                                            </p>

                                            <span className="text-xs text-muted-foreground">
                                                {formatTanggalWaktu(
                                                    audit.created_at,
                                                )}
                                            </span>
                                        </div>

                                        <p className="mt-1 text-sm text-muted-foreground">
                                            Oleh {audit.pengguna.name}
                                        </p>

                                        {audit.alasan && (
                                            <div className="mt-3 rounded-lg border bg-muted/30 p-3">
                                                <p className="text-xs font-medium text-muted-foreground">
                                                    Alasan Pembatalan
                                                </p>

                                                <p className="mt-1 whitespace-pre-wrap text-sm">
                                                    {audit.alasan}
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p className="py-6 text-center text-sm text-muted-foreground">
                                Belum ada riwayat aktivitas.
                            </p>
                        )}
                    </div>
                </div>

                {/* Footer */}
                <div className="flex justify-end">
                    <Button variant="outline" asChild>
                        <Link href="/stok-masuk">Kembali</Link>
                    </Button>
                </div>
            </div>

            {/* Modal Pembatalan */}
            <ModalPembatalan
                open={showCancelModal}
                onClose={() => setShowCancelModal(false)}
                kodeTransaksi={stokMasuk.kode_transaksi}
                url={`/stok-masuk/${stokMasuk.id}/cancel`}
                judul="Batalkan Stok Masuk"
                deskripsi="Pembatalan akan mengurangi stok produk sesuai jumlah pada transaksi ini. Tindakan ini tidak dapat dibatalkan kembali."
            />
        </>
    );
}

Show.layout = {
    breadcrumbs: [
        { title: 'Stok Masuk', href: '/stok-masuk' },
        { title: 'Detail Stok Masuk', href: '#' },
    ],
};