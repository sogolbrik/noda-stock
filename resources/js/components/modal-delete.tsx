import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';

import { Button } from '@/components/ui/button';
import { Loader2, Trash2 } from 'lucide-react';

interface Props {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    title?: string;
    description?: string;
    itemName?: string;
    loading?: boolean;
    onConfirm: () => void;
}

export default function ModalDelete({
    open,
    onOpenChange,
    title = 'Hapus Data',
    description = 'Apakah kamu yakin ingin menghapus data ini?',
    itemName,
    loading = false,
    onConfirm,
}: Props) {
    const handleClose = () => {
        if (!loading) {
            onOpenChange(false);
        }
    };

    return (
        <Dialog
            open={open}
            onOpenChange={(value) => {
                if (!value) handleClose();
            }}
        >
            <DialogContent className="gap-0 overflow-hidden rounded-2xl p-0 sm:max-w-md">
                <DialogHeader className="space-y-2 p-6 text-left">
                    <DialogTitle className="pr-8 text-xl font-semibold tracking-tight">
                        {title}
                    </DialogTitle>

                    <DialogDescription className="leading-relaxed">
                        {description}

                        {itemName && (
                            <span className="mt-4 flex items-center gap-3 rounded-xl border bg-muted/40 p-3">
                                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border bg-background">
                                    <Trash2 className="size-4 text-foreground" />
                                </span>

                                <span className="min-w-0">
                                    <span className="block text-xs text-muted-foreground">
                                        Data yang akan dihapus
                                    </span>
                                    <span className="block wrap-break-word font-medium text-foreground">
                                        {itemName}
                                    </span>
                                </span>
                            </span>
                        )}

                        <span className="mt-4 block text-xs text-muted-foreground">
                            Tindakan ini tidak dapat dibatalkan.
                        </span>
                    </DialogDescription>
                </DialogHeader>

                <DialogFooter className="grid grid-cols-2 gap-3 border-t bg-muted/40 px-6 py-4 sm:grid sm:space-x-0">
                    <Button
                        type="button"
                        variant="outline"
                        className="h-10 rounded-lg"
                        onClick={handleClose}
                        disabled={loading}
                    >
                        Batal
                    </Button>

                    <Button
                        type="button"
                        className="h-10 rounded-lg bg-foreground text-background hover:bg-foreground/85"
                        onClick={onConfirm}
                        disabled={loading}
                    >
                        {loading ? (
                            <>
                                <Loader2 className="mr-2 size-4 animate-spin" />
                                Menghapus...
                            </>
                        ) : (
                            <>
                                <Trash2 className="mr-2 size-4" />
                                Hapus
                            </>
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}