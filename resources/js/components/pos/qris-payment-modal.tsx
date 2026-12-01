import { useEffect, useState } from "react";
import QRCode from "qrcode";
import {
    AlertTriangle,
    CheckCircle2,
    Clock,
    Loader2,
    QrCode,
    XCircle,
} from "lucide-react";
import { toast } from "sonner";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export interface QrisPaymentSession {
    sale_id: number;
    order_number: string;
    amount_idr: number;
    qr_string: string;
    expires_at: string;
}

interface Props {
    session: QrisPaymentSession | null;
    onPaid: (receiptUrl: string) => void;
    onClose: () => void;
}

function getCsrfHeaders(): Record<string, string> {
    const cookieMatch = document.cookie.match(/XSRF-TOKEN=([^;]+)/);
    const metaToken =
        document
            .querySelector('meta[name="csrf-token"]')
            ?.getAttribute("content") ?? "";

    return {
        Accept: "application/json",
        "Content-Type": "application/json",
        ...(cookieMatch
            ? { "X-XSRF-TOKEN": decodeURIComponent(cookieMatch[1]) }
            : metaToken
              ? { "X-CSRF-TOKEN": metaToken }
              : {}),
    };
}

export function QrisPaymentModal({ session, onPaid, onClose }: Props) {
    const [qrDataUrl, setQrDataUrl] = useState<string>("");
    const [secondsLeft, setSecondsLeft] = useState<number>(0);
    const [status, setStatus] = useState<"pending" | "expired" | "cancelled">(
        "pending",
    );
    const [submitting, setSubmitting] = useState<"confirm" | "cancel" | null>(
        null,
    );

    useEffect(() => {
        if (!session?.qr_string) return;

        QRCode.toDataURL(session.qr_string, {
            width: 280,
            margin: 1,
            errorCorrectionLevel: "M",
            color: { dark: "#111827", light: "#FFFFFF" },
        })
            .then(setQrDataUrl)
            .catch(() => setQrDataUrl(""));
    }, [session?.qr_string]);

    useEffect(() => {
        if (!session) return;
        setStatus("pending");

        const updateCountdown = () => {
            const diff = Math.max(
                0,
                Math.floor(
                    (new Date(session.expires_at).getTime() - Date.now()) /
                        1000,
                ),
            );
            setSecondsLeft(diff);

            if (diff === 0) {
                setStatus((prev) => {
                    if (prev === "pending") {
                        fetch(`/checkout/qris/${session.sale_id}/cancel`, {
                            method: "POST",
                            credentials: "same-origin",
                            headers: getCsrfHeaders(),
                            body: JSON.stringify({ expired: true }),
                        }).catch(() => {});
                        return "expired";
                    }
                    return prev;
                });
            }
        };

        updateCountdown();
        const timer = setInterval(updateCountdown, 1000);
        return () => clearInterval(timer);
    }, [session]);

    async function handleConfirmPaid() {
        if (!session || submitting) return;
        setSubmitting("confirm");

        try {
            const res = await fetch(
                `/checkout/qris/${session.sale_id}/confirm`,
                {
                    method: "POST",
                    credentials: "same-origin",
                    headers: getCsrfHeaders(),
                },
            );

            const data = await res.json();
            if (!res.ok) {
                toast.error(data.message || "Gagal mengonfirmasi pembayaran.");
                return;
            }

            toast.success("Pembayaran QRIS DANA Bisnis dikonfirmasi!");
            onPaid(data.receipt_url);
        } catch {
            toast.error("Terjadi gangguan jaringan saat konfirmasi.");
        } finally {
            setSubmitting(null);
        }
    }

    async function handleCancel() {
        if (!session || submitting) return;
        setSubmitting("cancel");

        try {
            const res = await fetch(
                `/checkout/qris/${session.sale_id}/cancel`,
                {
                    method: "POST",
                    credentials: "same-origin",
                    headers: getCsrfHeaders(),
                    body: JSON.stringify({ expired: false }),
                },
            );

            const data = await res.json().catch(() => ({}));

            if (!res.ok || data.status !== "cancelled") {
                toast.error(data.message || "Gagal membatalkan pembayaran.");
                return;
            }

            setStatus("cancelled");
            toast.info("Pembayaran QRIS dibatalkan.");
            onClose();
        } catch {
            toast.error(
                "Gagal menghubungi server saat membatalkan pembayaran.",
            );
        } finally {
            setSubmitting(null);
        }
    }

    if (!session) return null;

    const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
    const seconds = String(secondsLeft % 60).padStart(2, "0");
    const formattedIdr = new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
    }).format(session.amount_idr);

    return (
        <Dialog
            open={Boolean(session)}
            onOpenChange={(open) => {
                if (!open && status !== "pending") onClose();
            }}
        >
            <DialogContent
                className="max-w-sm rounded-[14px] border-border bg-card p-6"
                onInteractOutside={(e) => {
                    if (status === "pending") e.preventDefault();
                }}
            >
                <DialogHeader className="text-center">
                    <div className="mx-auto mb-1 inline-flex items-center gap-1.5 rounded-full bg-primary/12 px-3 py-1 text-xs font-semibold text-primary">
                        <QrCode className="size-3.5" />
                        QRIS • DANA Bisnis
                    </div>
                    <DialogTitle className="text-center text-lg font-bold text-foreground">
                        Scan QRIS untuk Membayar
                    </DialogTitle>
                    <DialogDescription className="text-center font-mono text-xs text-muted-foreground">
                        Order #{session.order_number}
                    </DialogDescription>
                </DialogHeader>

                <div className="rounded-[10px] border border-border bg-muted/40 p-3.5 text-center">
                    <span className="block text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
                        Nominal Otomatis (Terkunci)
                    </span>
                    <span className="mt-0.5 block font-mono text-2xl font-extrabold text-foreground tabular-nums">
                        {formattedIdr}
                    </span>
                </div>

                <div className="flex flex-col items-center justify-center">
                    {status === "pending" ? (
                        <div className="flex w-full max-w-[264px] flex-col items-center rounded-[12px] border-2 border-zinc-200 bg-white p-4 shadow-sm">
                            {qrDataUrl ? (
                                <img
                                    src={qrDataUrl}
                                    alt={`QRIS ${session.order_number}`}
                                    className="mx-auto block aspect-square w-52 object-contain"
                                />
                            ) : (
                                <div className="flex aspect-square w-52 items-center justify-center text-xs text-zinc-500">
                                    Memuat QR Code...
                                </div>
                            )}
                            <p className="mt-2.5 text-center font-mono text-[10px] leading-tight font-semibold tracking-wider text-zinc-600 uppercase">
                                Scan via DANA / GoPay / OVO / M-Banking
                            </p>
                        </div>
                    ) : (
                        <div className="flex h-56 w-56 flex-col items-center justify-center rounded-[12px] border border-destructive/30 bg-destructive/10 p-4 text-center">
                            <AlertTriangle className="size-12 text-destructive" />
                            <p className="mt-3 text-sm font-bold text-destructive">
                                {status === "expired"
                                    ? "Batas Waktu Bayar Habis"
                                    : "Transaksi Dibatalkan"}
                            </p>
                            <p className="mt-1 text-xs text-muted-foreground">
                                Silakan ulangi checkout untuk membuat QR baru.
                            </p>
                        </div>
                    )}
                </div>

                {status === "pending" && (
                    <div
                        className={`flex items-center justify-center gap-2 rounded-[8px] border px-3 py-2 text-xs font-semibold ${
                            secondsLeft <= 60
                                ? "border-destructive/40 bg-destructive/10 text-destructive"
                                : "border-border bg-secondary/50 text-foreground"
                        }`}
                    >
                        <Clock className="size-3.5 shrink-0" />
                        <span>Sisa waktu bayar:</span>
                        <span className="font-mono text-sm font-bold tabular-nums">
                            {minutes}:{seconds}
                        </span>
                    </div>
                )}

                {status === "pending" ? (
                    <div className="flex flex-col gap-2">
                        <Button
                            type="button"
                            disabled={submitting !== null}
                            onClick={handleConfirmPaid}
                            className="min-h-10 w-full rounded-[8px] bg-primary text-xs font-semibold text-primary-foreground hover:bg-primary-strong"
                        >
                            {submitting === "confirm" ? (
                                <Loader2 className="mr-2 size-4 animate-spin" />
                            ) : (
                                <CheckCircle2 className="mr-2 size-4" />
                            )}
                            Konfirmasi Pembayaran Diterima
                        </Button>

                        <Button
                            type="button"
                            variant="outline"
                            disabled={submitting !== null}
                            onClick={handleCancel}
                            className="min-h-9 w-full rounded-[8px] border-destructive/40 text-xs font-semibold text-destructive hover:bg-destructive hover:text-destructive-foreground"
                        >
                            {submitting === "cancel" ? (
                                <Loader2 className="mr-2 size-4 animate-spin" />
                            ) : (
                                <XCircle className="mr-2 size-4" />
                            )}
                            Batalkan Pembayaran
                        </Button>
                    </div>
                ) : (
                    <Button
                        type="button"
                        onClick={onClose}
                        className="min-h-10 w-full rounded-[8px]"
                    >
                        Tutup
                    </Button>
                )}
            </DialogContent>
        </Dialog>
    );
}
