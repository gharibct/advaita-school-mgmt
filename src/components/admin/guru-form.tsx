"use client";

import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { SheetFooter } from "@/components/ui/sheet";
import { guruSchema, type GuruFormValues } from "@/schemas/guru";
import { useCreateGuru, useUpdateGuru, useUpdateGuruSchool } from "@/features/gurus/hooks";
import { useSchools } from "@/features/schools/hooks";
import type { GuruWithSchool } from "@/features/gurus/hooks";

interface GuruFormProps {
  guru?: GuruWithSchool;
  onDone: () => void;
}

export function GuruForm({ guru, onDone }: GuruFormProps) {
  const schools = useSchools();
  const createGuru = useCreateGuru();
  const updateGuru = useUpdateGuru(guru?.id ?? "");
  const updateSchool = useUpdateGuruSchool(guru?.id ?? "");
  const isEdit = !!guru;

  const form = useForm<GuruFormValues>({
    resolver: zodResolver(guruSchema),
    defaultValues: {
      fullName: guru?.fullName ?? "",
      email: guru?.email ?? "",
      mobileNumber: guru?.mobileNumber ?? "",
      schoolId: guru?.schoolId ?? "",
    },
  });

  useEffect(() => {
    form.reset({
      fullName: guru?.fullName ?? "",
      email: guru?.email ?? "",
      mobileNumber: guru?.mobileNumber ?? "",
      schoolId: guru?.schoolId ?? "",
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [guru?.id]);

  function onSubmit(values: GuruFormValues) {
    if (isEdit) {
      updateGuru.mutate(
        { fullName: values.fullName, email: values.email, mobileNumber: values.mobileNumber },
        {
          onSuccess: () => {
            if (values.schoolId !== guru?.schoolId) {
              updateSchool.mutate(values.schoolId, {
                onSuccess: () => {
                  toast.success("Guru updated.");
                  onDone();
                },
                onError: (err) => toast.error(err instanceof Error ? err.message : "Could not update school assignment."),
              });
            } else {
              toast.success("Guru updated.");
              onDone();
            }
          },
          onError: (err) => toast.error(err instanceof Error ? err.message : "Could not save Guru."),
        }
      );
    } else {
      createGuru.mutate(values, {
        onSuccess: () => {
          toast.success("Guru created.");
          onDone();
        },
        onError: (err) => toast.error(err instanceof Error ? err.message : "Could not save Guru."),
      });
    }
  }

  const isPending = createGuru.isPending || updateGuru.isPending || updateSchool.isPending;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-1 flex-col" noValidate>
        <div className="flex-1 space-y-4 overflow-y-auto px-4">
          <FormField
            control={form.control}
            name="fullName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Full Name</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input {...field} type="email" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="mobileNumber"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Mobile Number</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="schoolId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Assigned School</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select a school" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {schools.data?.map((s) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormDescription>Only one active Guru is allowed per school for this MVP.</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <SheetFooter>
          <Button type="submit" disabled={isPending}>
            {isPending ? "Saving..." : isEdit ? "Save Changes" : "Create Guru"}
          </Button>
          <Button type="button" variant="outline" onClick={onDone}>
            Cancel
          </Button>
        </SheetFooter>
      </form>
    </Form>
  );
}
