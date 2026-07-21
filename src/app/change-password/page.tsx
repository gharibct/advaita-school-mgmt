"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { KeyRound } from "lucide-react";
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
import { AppHeader } from "@/components/shared/app-header";
import { RoleGuard } from "@/components/shared/role-guard";
import { changePasswordSchema, type ChangePasswordFormValues } from "@/schemas/auth";
import { useChangePassword } from "@/features/auth/hooks";
import { ApiError } from "@/lib/api-client";

function ChangePasswordForm() {
  const router = useRouter();
  const changePassword = useChangePassword();

  const form = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });

  function onSubmit(values: ChangePasswordFormValues) {
    changePassword.mutate(values, {
      onSuccess: () => {
        toast.success("Password updated successfully.");
        form.reset();
        router.back();
      },
      onError: (err) => {
        const message = err instanceof ApiError ? err.message : "Could not update password.";
        if (err instanceof ApiError && err.code === "INVALID_CURRENT_PASSWORD") {
          form.setError("currentPassword", { message });
        } else {
          toast.error(message);
        }
      },
    });
  }

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <AppHeader title="Change Password" showBack />
      <div className="flex flex-1 justify-center px-4 py-8">
        <div className="w-full max-w-sm">
          <div className="mb-6 flex flex-col items-center text-center">
            <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
              <KeyRound className="h-7 w-7 text-primary" aria-hidden="true" />
            </div>
            <p className="text-base text-muted-foreground">
              Choose a new password with at least 6 characters.
            </p>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5" noValidate>
              <FormField
                control={form.control}
                name="currentPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Current Password</FormLabel>
                    <FormControl>
                      <Input {...field} type="password" autoComplete="current-password" className="h-11 text-base" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="newPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>New Password</FormLabel>
                    <FormControl>
                      <Input {...field} type="password" autoComplete="new-password" className="h-11 text-base" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="confirmPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Confirm New Password</FormLabel>
                    <FormControl>
                      <Input {...field} type="password" autoComplete="new-password" className="h-11 text-base" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" size="touch" className="w-full" disabled={changePassword.isPending}>
                {changePassword.isPending ? "Updating..." : "Update Password"}
              </Button>
            </form>
          </Form>
        </div>
      </div>
    </div>
  );
}

export default function ChangePasswordPage() {
  return (
    <RoleGuard allowedRoles={["STUDENT", "GURU", "ADMIN"]}>
      <ChangePasswordForm />
    </RoleGuard>
  );
}
