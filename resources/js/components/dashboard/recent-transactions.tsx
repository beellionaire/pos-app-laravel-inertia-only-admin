import { memo } from "react";
import { Link } from "@inertiajs/react";
import { ArrowRight, Printer, ReceiptText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useCurrency } from "@/hooks/use-currency";
import { RecentTransactionItem } from "./types";

interface Props {
    transactions: RecentTransactionItem[];
}

function getStatusMeta(status: string) {
    switch (status) {
        case "voided":
            return {
                label: "Voided",
                badgeClass:
                    "rounded-[4px] border-destructive/30 bg-destructive/12 font-medium text-destructive",
                isInactive: true,
            };
        case "cancelled":
            return {
                label: "Cancelled",
                badgeClass:
                    "rounded-[4px] border-destructive/30 bg-destructive/12 font-medium text-destructive",
                isInactive: true,
            };
        case "expired":
            return {
                label: "Expired",
                badgeClass:
                    "rounded-[4px] border-border bg-muted font-medium text-muted-foreground",
                isInactive: true,
            };
        case "pending":
            return {
                label: "Pending",
                badgeClass:
                    "rounded-[4px] border-amber-500/30 bg-amber-500/12 font-medium text-amber-600 dark:text-amber-400",
                isInactive: false,
            };
        default:
            return {
                label: "Completed",
                badgeClass:
                    "rounded-[4px] border-success/30 bg-success/12 font-medium text-success",
                isInactive: false,
            };
    }
}

export const RecentTransactions = memo(function RecentTransactions({
    transactions,
}: Props) {
    const { format } = useCurrency();

    return (
        <div className="overflow-hidden rounded-[12px] border border-border bg-card">
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
                <div className="flex items-center gap-2">
                    <ReceiptText className="size-4 text-primary" />
                    <h2 className="text-sm font-semibold text-foreground">
                        Recent Transactions
                    </h2>
                </div>

                <Link
                    href="/sales"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline dark:text-primary-strong"
                >
                    View All History
                    <ArrowRight className="size-3.5" />
                </Link>
            </div>

            {transactions.length === 0 ? (
                <div className="px-5 py-12 text-center">
                    <p className="text-sm font-semibold text-foreground">
                        No recent transactions
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                        Complete an order in the POS terminal to see live
                        activity here.
                    </p>
                </div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[680px] border-collapse text-xs">
                        <thead className="border-b border-border bg-muted/60 font-semibold text-muted-foreground">
                            <tr>
                                <th className="px-5 py-3 text-left">Order</th>
                                <th className="px-4 py-3 text-left">Items</th>
                                <th className="px-4 py-3 text-left">Cashier</th>
                                <th className="px-4 py-3 text-center">
                                    Method
                                </th>
                                <th className="px-4 py-3 text-right">Total</th>
                                <th className="px-4 py-3 text-center">
                                    Status
                                </th>
                                <th className="px-5 py-3 text-right">Time</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {transactions.map((trx) => {
                                const statusMeta = getStatusMeta(trx.status);
                                return (
                                    <tr
                                        key={trx.id}
                                        className="transition-colors hover:bg-muted/40"
                                    >
                                        <td className="px-5 py-3 font-mono font-semibold text-primary dark:text-primary-strong">
                                            <Link
                                                href={`/receipt/${trx.id}`}
                                                className="inline-flex items-center gap-1.5 hover:underline"
                                            >
                                                {trx.order_number}
                                                <Printer className="size-3 opacity-70" />
                                            </Link>
                                        </td>

                                        <td className="max-w-[240px] truncate px-4 py-3 font-medium text-foreground">
                                            {trx.items_summary}
                                        </td>

                                        <td className="px-4 py-3 text-muted-foreground">
                                            {trx.cashier}
                                        </td>

                                        <td className="px-4 py-3 text-center">
                                            <span className="rounded-[4px] border border-border bg-secondary/70 px-2 py-0.5 font-medium text-secondary-foreground">
                                                {trx.payment_method}
                                            </span>
                                        </td>

                                        <td
                                            className={`px-4 py-3 text-right font-mono font-semibold tabular-nums ${
                                                statusMeta.isInactive
                                                    ? "text-muted-foreground line-through"
                                                    : "text-foreground"
                                            }`}
                                        >
                                            {format(trx.total)}
                                        </td>

                                        <td className="px-4 py-3 text-center">
                                            <Badge
                                                variant="outline"
                                                className={
                                                    statusMeta.badgeClass
                                                }
                                            >
                                                {statusMeta.label}
                                            </Badge>
                                        </td>

                                        <td className="px-5 py-3 text-right text-muted-foreground">
                                            {trx.time_ago}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
});
