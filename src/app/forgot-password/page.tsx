"use client";

import { useState } from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { ArrowLeft, KeyRound, MailCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { forgotPasswordSchema, type ForgotPasswordFormValues } from "@/schemas/auth";
import { useForgotPassword } from "@/features/auth/hooks";
import { ApiError } from "@/lib/api-client";

export default function ForgotPasswordPage() {
  const [submittedMessage, setSubmittedMessage] = useState<string | null>(null);
  const forgotPassword = useForgotPassword();

  const form = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { identifier: "" },
  });

  function onSubmit(values: ForgotPasswordFormValues) {
    forgotPassword.mutate(values, {
      onSuccess: (data) => setSubmittedMessage(data.message),
      onError: (err) => {
        form.setError("identifier", {
          message: err instanceof ApiError ? err.message : "Something went wrong. Please try again.",
        });
      },
    });
  }

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-sm">
        <Link
          href="/login"
          className="mb-6 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Login
        </Link>

        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
            <KeyRound className="h-7 w-7 text-primary" aria-hidden="true" />
          </div>
          <h1 className="text-xl font-semibold text-foreground">Forgot Password</h1>
          <p className="mt-1 text-base text-muted-foreground">
            Enter your email or mobile number and we will send you instructions to reset your password.
          </p>
        </div>

        {submittedMessage ? (
          <div className="rounded-xl border border-success/30 bg-success/10 p-4 text-center">
            <MailCheck className="mx-auto mb-2 h-8 w-8 text-success" aria-hidden="true" />
            <p className="text-base font-medium text-foreground">{submittedMessage}</p>
            <Button className="mt-4 w-full" size="touch" render={<Link href="/login" />}>
              Return to Login
            </Button>
          </div>
        ) : (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5" noValidate>
              <FormField
                control={form.control}
                name="identifier"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email or Mobile Number</FormLabel>
                    <FormControl>
                      <Input {...field} type="text" className="h-11 text-base" placeholder="you@example.com" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" size="touch" className="w-full" disabled={forgotPassword.isPending}>
                {forgotPassword.isPending ? "Sending..." : "Send Reset Instructions"}
              </Button>
            </form>
          </Form>
        )}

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
