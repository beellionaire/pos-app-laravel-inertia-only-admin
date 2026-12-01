import { ReactNode } from "react";
import { Form, Head } from "@inertiajs/react";
import InputError from "@/components/input-error";
import PasskeyVerify from "@/components/passkey-verify";
import PasswordInput from "@/components/password-input";
import TextLink from "@/components/text-link";
import { AuthSplitLayout } from "@/components/auth/auth-split-layout";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { register } from "@/routes";
import { store } from "@/routes/login";
import { request } from "@/routes/password";

type Props = {
    status?: string;
    canResetPassword: boolean;
};

export default function Login({ status, canResetPassword }: Props) {
    return (
        <>
            <Head title="Log in" />

            {status && (
                <div
                    role="status"
                    className="mb-5 rounded-[8px] border border-success/30 bg-success/10 px-3.5 py-2.5 text-sm font-medium text-success"
                >
                    {status}
                </div>
            )}

            <div className="mb-5">
                <PasskeyVerify />
            </div>

            <Form
                {...store.form()}
                resetOnSuccess={["password"]}
                className="flex flex-col gap-5"
            >
                {({ processing, errors }) => (
                    <>
                        <div className="grid gap-4">
                            <div className="grid gap-2">
                                <Label
                                    htmlFor="email"
                                    className="text-sm font-medium text-foreground"
                                >
                                    Email address
                                </Label>
                                <Input
                                    id="email"
                                    type="email"
                                    name="email"
                                    required
                                    autoFocus
                                    tabIndex={1}
                                    autoComplete="email"
                                    placeholder="email@example.com"
                                    className="h-10 rounded-[8px] border-input bg-card text-foreground placeholder:text-muted-foreground/70"
                                />
                                <InputError message={errors.email} />
                            </div>

                            <div className="grid gap-2">
                                <div className="flex items-center justify-between gap-2">
                                    <Label
                                        htmlFor="password"
                                        className="text-sm font-medium text-foreground"
                                    >
                                        Password
                                    </Label>
                                    {canResetPassword && (
                                        <TextLink
                                            href={request()}
                                            className="text-xs font-medium text-primary hover:text-primary-strong dark:text-primary-strong"
                                            tabIndex={5}
                                        >
                                            Forgot your password?
                                        </TextLink>
                                    )}
                                </div>
                                <PasswordInput
                                    id="password"
                                    name="password"
                                    required
                                    tabIndex={2}
                                    autoComplete="current-password"
                                    placeholder="Password"
                                    className="h-10 rounded-[8px] border-input bg-card text-foreground placeholder:text-muted-foreground/70"
                                />
                                <InputError message={errors.password} />
                            </div>

                            <div className="flex items-center gap-2.5 pt-0.5">
                                <Checkbox
                                    id="remember"
                                    name="remember"
                                    tabIndex={3}
                                    className="rounded-[4px] border-input data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground"
                                />
                                <Label
                                    htmlFor="remember"
                                    className="cursor-pointer text-sm font-normal text-foreground"
                                >
                                    Remember me
                                </Label>
                            </div>

                            <Button
                                type="submit"
                                className="mt-2 min-h-10 w-full rounded-[8px] bg-primary font-semibold text-primary-foreground transition-colors duration-150 hover:bg-primary-strong dark:hover:opacity-90"
                                tabIndex={4}
                                disabled={processing}
                                data-test="login-button"
                            >
                                {processing && <Spinner className="mr-2" />}
                                Log in
                            </Button>
                        </div>

                        <div className="border-t border-border pt-4 text-center text-sm font-normal text-muted-foreground">
                            Don't have an account?{" "}
                            <TextLink
                                href={register()}
                                tabIndex={5}
                                className="font-semibold text-primary hover:text-primary-strong dark:text-primary-strong"
                            >
                                Sign up
                            </TextLink>
                        </div>
                    </>
                )}
            </Form>
        </>
    );
}

Login.layout = (page: ReactNode) => (
    <AuthSplitLayout
        title="Log in to your account"
        description="Enter your email and password below to log in"
    >
        {page}
    </AuthSplitLayout>
);
