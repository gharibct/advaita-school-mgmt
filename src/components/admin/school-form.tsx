"use client";

import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { SheetFooter } from "@/components/ui/sheet";
import { schoolSchema, type SchoolFormValues } from "@/schemas/school";
import { useCreateSchool, useUpdateSchool } from "@/features/schools/hooks";
import type { School } from "@/types";

interface SchoolFormProps {
  school?: School;
  onDone: () => void;
}

export function SchoolForm({ school, onDone }: SchoolFormProps) {
  const createSchool = useCreateSchool();
  const updateSchool = useUpdateSchool(school?.id ?? "");
  const isEdit = !!school;

  const form = useForm<SchoolFormValues>({
    resolver: zodResolver(schoolSchema),
    defaultValues: {
      name: school?.name ?? "",
      shortName: school?.shortName ?? "",
      description: school?.description ?? "",
      location: school?.location ?? "",
      contactEmail: school?.contactEmail ?? "",
      contactPhone: school?.contactPhone ?? "",
    },
  });

  useEffect(() => {
    form.reset({
      name: school?.name ?? "",
      shortName: school?.shortName ?? "",
      description: school?.description ?? "",
      location: school?.location ?? "",
      contactEmail: school?.contactEmail ?? "",
      contactPhone: school?.contactPhone ?? "",
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [school?.id]);

  function onSubmit(values: SchoolFormValues) {
    const mutation = isEdit ? updateSchool : createSchool;
    mutation.mutate(values, {
      onSuccess: () => {
        toast.success(isEdit ? "School updated." : "School created.");
        onDone();
      },
      onError: () => toast.error("Could not save school. Please try again."),
    });
  }

  const isPending = createSchool.isPending || updateSchool.isPending;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-1 flex-col" noValidate>
        <div className="flex-1 space-y-4 overflow-y-auto px-4">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>School Name</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="shortName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Short Name</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Description</FormLabel>
                <FormControl>
                  <Textarea {...field} rows={3} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="location"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Location</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="contactEmail"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Contact Email</FormLabel>
                <FormControl>
                  <Input {...field} type="email" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="contactPhone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Contact Phone</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <SheetFooter>
          <Button type="submit" disabled={isPending}>
            {isPending ? "Saving..." : isEdit ? "Save Changes" : "Create School"}
          </Button>
          <Button type="button" variant="outline" onClick={onDone}>
            Cancel
          </Button>
        </SheetFooter>
      </form>
    </Form>
  );
}
