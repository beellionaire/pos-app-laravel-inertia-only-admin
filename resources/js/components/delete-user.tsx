import { useId, useRef } from "react";
import { Form } from "@inertiajs/react";
import { AlertTriangle, Loader2, Trash2 } from "lucide-react";

import ProfileController from "@/actions/App/Http/Controllers/Settings/ProfileController";
import InputError from "@/components/input-error";
import PasswordInput from "@/components/password-input";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";

export default function DeleteUser() {
    const uid = useId();
    const passwordInput = useRef<HTMLInputElement>(null);

    return (
        <div className="space-y-4">
            {/* Header Section */}
            <div className="flex items-start gap-3 border-b border-border pb-4">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-[8px] border border-destructive/30 bg-destructive/10 text-destructive">
                    <Trash2 className="size-4" />
                </div>
                <div className="space-y-0.5">
                    <h2 className="text-base font-semibold text-foreground">
                        Delete Account
                    </h2>
                    <p className="text-xs text-muted-foreground">
                        Permanently remove your account if it has no linked
                        sales transactions.
                    </p>
                </div>
            </div>

            {/* Warning Box */}
            <div className="flex flex-col justify-between gap-4 rounded-[8px] border border-destructive/30 bg-destructive/10 p-4 sm:flex-row sm:items-center">
                <div className="space-y-1">
                    <p className="flex items-center gap-1.5 text-xs font-semibold text-destructive">
                        <AlertTriangle className="size-3.5 shrink-0" />
                        Danger Zone
                    </p>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                        Once deleted, your account cannot be recovered. Accounts
                        with existing POS sales history cannot be deleted.
                    </p>
                </div>

                <Dialog>
                    <DialogTrigger asChild>
                        <Button
                            type="button"
                            variant="destructive"
                            data-test="delete-user-button"
                            className="min-h-9 shrink-0 rounded-[8px] px-4 text-xs font-semibold"
                        >
                            Delete Account
                        </Button>
                    </DialogTrigger>

                    <DialogContent className="rounded-[12px] border-border bg-card sm:max-w-md">
                        <DialogHeader>
                            <DialogTitle className="text-base font-semibold text-foreground">
                                Are you sure you want to delete your account?
                            </DialogTitle>
                            <DialogDescription className="text-xs leading-relaxed text-muted-foreground">
                                Please enter your current password to confirm.
                                If this account is still linked to any sales
                                records, deletion will be blocked automatically.
                            </DialogDescription>
                        </DialogHeader>

                        <Form
                            {...ProfileController.destroy.form()}
                            options={{
                                preserveScroll: true,
                            }}
                            onError={() => passwordInput.current?.focus()}
                            resetOnSuccess
                            className="space-y-4"
                        >
                            {({ resetAndClearErrors, processing, errors }) => (
                                <>
                                    {/* Alert Banner saat ditolak karena relasi atau password salah */}
                                    {errors.password && (
                                        <div
                                            role="alert"
                                            className="flex items-start gap-2.5 rounded-[8px] border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive"
                                        >
                                            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                                            <span className="leading-relaxed font-medium">
                                                {errors.password}
                                            </span>
                                        </div>
                                    )}

                                    <div className="space-y-1.5">
                                        <Label
                                            htmlFor={`${uid}-delete-password`}
                                            className="text-xs font-medium text-foreground"
                                        >
                                            Confirm Password
                                        </Label>

                                        <PasswordInput
                                            id={`${uid}-delete-password`}
                                            name="password"
                                            ref={passwordInput}
                                            placeholder="Enter your password"
                                            autoComplete="current-password"
                                            className="h-9 rounded-[8px] bg-background"
                                        />

                                        <InputError message={errors.password} />
                                    </div>

                                    <DialogFooter className="gap-2 border-t border-border pt-3">
                                        <DialogClose asChild>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                onClick={() =>
                                                    resetAndClearErrors()
                                                }
                                                disabled={processing}
                                                className="min-h-9 rounded-[8px] text-xs font-medium"
                                            >
                                                Cancel
                                            </Button>
                                        </DialogClose>

                                        <Button
                                            type="submit"
                                            variant="destructive"
                                            disabled={processing}
                                            data-test="confirm-delete-user-button"
                                            className="min-h-9 rounded-[8px] px-4 text-xs font-semibold"
                                        >
                                            {processing && (
                                                <Loader2 className="mr-2 size-3.5 animate-spin" />
                                            )}
                                            {processing
                                                ? "Checking..."
                                                : "Confirm Delete"}
                                        </Button>
                                    </DialogFooter>
                                </>
                            )}
                        </Form>
                    </DialogContent>
                </Dialog>
            </div>
        </div>
    );
}
