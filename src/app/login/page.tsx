"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Eye, EyeOff, GraduationCap } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { loginSchema, type LoginFormValues } from "@/schemas/auth";
import { useLogin } from "@/features/auth/hooks";
import { ApiError } from "@/lib/api-client";
import { useAuthStore } from "@/stores/auth-store";

const ROLE_HOME: Record<string, string> = {
  STUDENT: "/student/home",
  GURU: "/guru/dashboard",
  ADMIN: "/admin/dashboard",
};

const DEMO_ACCOUNTS = [
  { role: "Student", identifier: "student@example.com" },
  { role: "Guru", identifier: "guru@example.com" },
  { role: "Admin", identifier: "admin@example.com" },
];

export default function LoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const login = useLogin();
  const hasHydrated = useAuthStore((s) => s.hasHydrated);
  const user = useAuthStore((s) => s.user);

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { identifier: "", password: "", rememberMe: false },
  });

  useEffect(() => {
    if (hasHydrated && user) {
      router.replace(ROLE_HOME[user.role] ?? "/login");
    }
  }, [hasHydrated, user, router]);

  function onSubmit(values: LoginFormValues) {
    login.mutate(values, {
      onSuccess: (data) => {
        toast.success(`Welcome, ${data.user.fullName.split(" ")[0]}.`);
        router.replace(ROLE_HOME[data.user.role] ?? "/");
      },
      onError: (err) => {
        const message = err instanceof ApiError ? err.message : "Login failed. Please try again.";
        toast.error(message);
      },
    });
  }

  function fillDemo(identifier: string) {
    form.setValue("identifier", identifier, { shouldValidate: true });
    form.setValue("password", "password", { shouldValidate: true });
  }

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
            <GraduationCap className="h-8 w-8 text-primary" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-semibold text-foreground">Vedanta Learning</h1>
          <p className="mt-1 text-base text-muted-foreground">Vedanta Study Centre</p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5" noValidate>
            <FormField
              control={form.control}
              name="identifier"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email or Mobile Number</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      type="text"
                      autoComplete="username"
                      inputMode="email"
                      className="h-11 text-base"
                      placeholder="you@example.com"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Password</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input
                        {...field}
                        type={showPassword ? "text" : "password"}
                        autoComplete="current-password"
                        className="h-11 pr-11 text-base"
                        placeholder="Enter your password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        aria-pressed={showPassword}
                        className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-muted-foreground hover:text-foreground"
                      >
                        {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                      </button>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex items-center justify-between">
              <FormField
                control={form.control}
                name="rememberMe"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center gap-2 space-y-0">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={(checked) => field.onChange(checked === true)}
                      />
                    </FormControl>
                    <FormLabel className="text-sm font-normal">Remember me</FormLabel>
                  </FormItem>
                )}
              />
              <Link href="/forgot-password" className="text-sm font-medium text-primary underline-offset-4 hover:underline">
                Forgot password?
              </Link>
            </div>

            <Button type="submit" size="touch" className="w-full" disabled={login.isPending}>
              {login.isPending ? "Signing in..." : "Log In"}
            </Button>
          </form>
        </Form>

        <div className="mt-8 rounded-xl border border-border bg-muted/40 p-4">
          <p className="text-sm font-semibold text-foreground">Demo accounts (prototype only)</p>
          <p className="mt-1 text-sm text-muted-foreground">Password for all accounts: password</p>
          <div className="mt-3 flex flex-col gap-2">
            {DEMO_ACCOUNTS.map((account) => (
              <button
                key={account.identifier}
                type="button"
                onClick={() => fillDemo(account.identifier)}
                className="flex min-h-11 items-center justify-between rounded-lg border border-border bg-background px-3 text-left text-sm hover:bg-muted"
              >
                <span className="font-medium text-foreground">{account.role}</span>
                <span className="text-muted-foreground">{account.identifier}</span>
              </button>
            ))}
          </div>
        </div>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Need help?{" "}
          <a href="mailto:support@example.org" className="font-medium text-primary underline-offset-4 hover:underline">
            Contact support
          </a>
        </p>
      </div>
    </div>
  );
}
