import { useRef } from "react";
import { Form, Head, usePage } from "@inertiajs/react";
import { KeyRound, Palette, ShieldCheck, User } from "lucide-react";

import ProfileController from "@/actions/App/Http/Controllers/Settings/ProfileController";
import SecurityController from "@/actions/App/Http/Controllers/Settings/SecurityController";
import AppearanceTabs from "@/components/appearance-tabs";
import DeleteUser from "@/components/delete-user";
import InputError from "@/components/input-error";
import ManagePasskeys, {
    type Props as ManagePasskeysProps,
} from "@/components/manage-passkeys";
import ManageTwoFactor, {
    type Props as ManageTwoFactorProps,
} from "@/components/manage-two-factor";
import PasswordInput from "@/components/password-input";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { edit } from "@/routes/profile";
import type { Auth } from "@/types";

type PageProps = {
    auth: Auth;
};

type Props = {
    mustVerifyEmail?: boolean;
    status?: string;
    passwordRules: string;
} & ManagePasskeysProps &
    ManageTwoFactorProps;

export default function Profile({
    passwordRules,
    canManageTwoFactor,
    requiresConfirmation,
    twoFactorEnabled,
    canManagePasskeys,
    passkeys,
}: Props) {
    const { auth } = usePage<PageProps>().props;
    const passwordInput = useRef<HTMLInputElement>(null);
    const currentPasswordInput = useRef<HTMLInputElement>(null);

    return (
        <>
            <Head title="Account Settings" />

            <div className="mx-auto flex w-full max-w-full flex-1 flex-col gap-6 p-4 md:p-6">
                {/* Page Header */}
                <div className="flex flex-col justify-between gap-4 border-b border-border pb-4 sm:flex-row sm:items-center">
                    <div className="space-y-1">
                        <h1 className="text-2xl font-semibold text-foreground">
                            Account Settings
                        </h1>
                        <p className="text-xs font-normal text-muted-foreground">
                            Manage your profile details, interface theme, and
                            account security in one place.
                        </p>
                    </div>
                </div>

                {/* Grid 2 Kolom Seimbang */}
                <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
                    {/* Kolom Kiri: Profile + Appearance + Delete Account */}
                    <div className="flex flex-col gap-6 xl:col-span-6">
                        {/* Card 1: Profile Information */}
                        <section className="rounded-[12px] border border-border bg-card p-5 md:p-6">
                            <div className="mb-5 flex items-start gap-3 border-b border-border pb-4">
                                <div className="flex size-9 shrink-0 items-center justify-center rounded-[8px] border border-border bg-secondary text-primary">
                                    <User className="size-4" />
                                </div>
                                <div className="space-y-0.5">
                                    <h2 className="text-base font-semibold text-foreground">
                                        Profile Information
                                    </h2>
                                    <p className="text-xs text-muted-foreground">
                                        Update your account display name and
                                        email address.
                                    </p>
                                </div>
                            </div>

                            <Form
                                {...ProfileController.update.form()}
                                options={{
                                    preserveScroll: true,
                                }}
                                className="space-y-4"
                            >
                                {({ processing, errors }) => (
                                    <>
                                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                            <div className="space-y-1.5">
                                                <Label
                                                    htmlFor="name"
                                                    className="text-xs font-medium text-foreground"
                                                >
                                                    Full Name
                                                </Label>
                                                <Input
                                                    id="name"
                                                    name="name"
                                                    defaultValue={
                                                        auth.user.name
                                                    }
                                                    required
                                                    autoComplete="name"
                                                    placeholder="Full name"
                                                    className="h-9 rounded-[8px] bg-background"
                                                />
                                                <InputError
                                                    message={errors.name}
                                                />
                                            </div>

                                            <div className="space-y-1.5">
                                                <Label
                                                    htmlFor="email"
                                                    className="text-xs font-medium text-foreground"
                                                >
                                                    Email Address
                                                </Label>
                                                <Input
                                                    id="email"
                                                    type="email"
                                                    name="email"
                                                    defaultValue={
                                                        auth.user.email
                                                    }
                                                    required
                                                    autoComplete="username"
                                                    placeholder="Email address"
                                                    className="h-9 rounded-[8px] bg-background"
                                                />
                                                <InputError
                                                    message={errors.email}
                                                />
                                            </div>
                                        </div>

                                        <div className="flex justify-end border-t border-border pt-4">
                                            <Button
                                                disabled={processing}
                                                data-test="update-profile-button"
                                                className="min-h-9 rounded-[8px] bg-primary px-4 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary-strong"
                                            >
                                                {processing
                                                    ? "Saving..."
                                                    : "Save Profile"}
                                            </Button>
                                        </div>
                                    </>
                                )}
                            </Form>
                        </section>

                        {/* Card 2: Appearance */}
                        <section className="rounded-[12px] border border-border bg-card p-5 md:p-6">
                            <div className="mb-5 flex items-start gap-3 border-b border-border pb-4">
                                <div className="flex size-9 shrink-0 items-center justify-center rounded-[8px] border border-border bg-secondary text-primary">
                                    <Palette className="size-4" />
                                </div>
                                <div className="space-y-0.5">
                                    <h2 className="text-base font-semibold text-foreground">
                                        Appearance & Theme
                                    </h2>
                                    <p className="text-xs text-muted-foreground">
                                        Choose between light, dark, or system
                                        theme for the POS workspace.
                                    </p>
                                </div>
                            </div>

                            <AppearanceTabs />
                        </section>

                        {/* Card 3: Delete Account */}
                        <section className="rounded-[12px] border border-destructive/30 bg-card p-5 md:p-6">
                            <DeleteUser />
                        </section>
                    </div>

                    {/* Kolom Kanan: Update Password + 2FA & Passkeys */}
                    <div className="flex flex-col gap-6 xl:col-span-6">
                        {/* Card 4: Update Password */}
                        <section className="rounded-[12px] border border-border bg-card p-5 md:p-6">
                            <div className="mb-5 flex items-start gap-3 border-b border-border pb-4">
                                <div className="flex size-9 shrink-0 items-center justify-center rounded-[8px] border border-border bg-secondary text-primary">
                                    <KeyRound className="size-4" />
                                </div>
                                <div className="space-y-0.5">
                                    <h2 className="text-base font-semibold text-foreground">
                                        Update Password
                                    </h2>
                                    <p className="text-xs text-muted-foreground">
                                        Use a strong, random password to keep
                                        your cashier and admin access secure.
                                    </p>
                                </div>
                            </div>

                            <Form
                                {...SecurityController.update.form()}
                                options={{
                                    preserveScroll: true,
                                }}
                                resetOnError={[
                                    "password",
                                    "password_confirmation",
                                    "current_password",
                                ]}
                                resetOnSuccess
                                onError={(errors) => {
                                    if (errors.password) {
                                        passwordInput.current?.focus();
                                    }
                                    if (errors.current_password) {
                                        currentPasswordInput.current?.focus();
                                    }
                                }}
                                className="space-y-4"
                            >
                                {({ errors, processing }) => (
                                    <>
                                        <div className="space-y-1.5">
                                            <Label
                                                htmlFor="current_password"
                                                className="text-xs font-medium text-foreground"
                                            >
                                                Current Password
                                            </Label>
                                            <PasswordInput
                                                id="current_password"
                                                ref={currentPasswordInput}
                                                name="current_password"
                                                className="h-9 rounded-[8px] bg-background"
                                                autoComplete="current-password"
                                                placeholder="Enter current password"
                                            />
                                            <InputError
                                                message={
                                                    errors.current_password
                                                }
                                            />
                                        </div>

                                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                            <div className="space-y-1.5">
                                                <Label
                                                    htmlFor="password"
                                                    className="text-xs font-medium text-foreground"
                                                >
                                                    New Password
                                                </Label>
                                                <PasswordInput
                                                    id="password"
                                                    ref={passwordInput}
                                                    name="password"
                                                    className="h-9 rounded-[8px] bg-background"
                                                    autoComplete="new-password"
                                                    placeholder="New password"
                                                    passwordrules={
                                                        passwordRules
                                                    }
                                                />
                                                <InputError
                                                    message={errors.password}
                                                />
                                            </div>

                                            <div className="space-y-1.5">
                                                <Label
                                                    htmlFor="password_confirmation"
                                                    className="text-xs font-medium text-foreground"
                                                >
                                                    Confirm Password
                                                </Label>
                                                <PasswordInput
                                                    id="password_confirmation"
                                                    name="password_confirmation"
                                                    className="h-9 rounded-[8px] bg-background"
                                                    autoComplete="new-password"
                                                    placeholder="Confirm new password"
                                                    passwordrules={
                                                        passwordRules
                                                    }
                                                />
                                                <InputError
                                                    message={
                                                        errors.password_confirmation
                                                    }
                                                />
                                            </div>
                                        </div>

                                        <div className="flex justify-end border-t border-border pt-4">
                                            <Button
                                                disabled={processing}
                                                data-test="update-password-button"
                                                className="min-h-9 rounded-[8px] bg-primary px-4 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary-strong"
                                            >
                                                {processing
                                                    ? "Updating..."
                                                    : "Update Password"}
                                            </Button>
                                        </div>
                                    </>
                                )}
                            </Form>
                        </section>

                        {/* Card 5: Optional Two-Factor & Passkeys */}
                        {(canManageTwoFactor || canManagePasskeys) && (
                            <section className="space-y-6 rounded-[12px] border border-border bg-card p-5 md:p-6">
                                <div className="flex items-start justify-between gap-3 border-b border-border pb-4">
                                    <div className="flex items-start gap-3">
                                        <div className="flex size-9 shrink-0 items-center justify-center rounded-[8px] border border-border bg-secondary text-primary">
                                            <ShieldCheck className="size-4" />
                                        </div>
                                        <div className="space-y-0.5">
                                            <h2 className="text-base font-semibold text-foreground">
                                                Two-Factor & Passkeys
                                            </h2>
                                            <p className="text-xs text-muted-foreground">
                                                Add an optional authenticator
                                                app or biometric passkey for
                                                faster sign-in.
                                            </p>
                                        </div>
                                    </div>

                                    <span className="shrink-0 rounded-[4px] border border-border bg-secondary px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                                        Optional
                                    </span>
                                </div>

                                {canManageTwoFactor && (
                                    <ManageTwoFactor
                                        canManageTwoFactor={canManageTwoFactor}
                                        requiresConfirmation={
                                            requiresConfirmation
                                        }
                                        twoFactorEnabled={twoFactorEnabled}
                                    />
                                )}

                                {canManagePasskeys && (
                                    <ManagePasskeys
                                        canManagePasskeys={canManagePasskeys}
                                        passkeys={passkeys}
                                    />
                                )}
                            </section>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}

Profile.layout = {
    breadcrumbs: [
        {
            title: "Account Settings",
            href: edit(),
        },
    ],
};
