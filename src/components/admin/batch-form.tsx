"use client";

import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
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
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { SheetFooter } from "@/components/ui/sheet";
import { batchSchema, type BatchFormValues } from "@/schemas/batch";
import { useCreateBatch, useUpdateBatch } from "@/features/batches/hooks";
import { useSchools } from "@/features/schools/hooks";
import type { Batch } from "@/types";

interface BatchFormProps {
  batch?: Batch;
  onDone: () => void;
}

export function BatchForm({ batch, onDone }: BatchFormProps) {
  const schools = useSchools();
  const createBatch = useCreateBatch();
  const updateBatch = useUpdateBatch(batch?.id ?? "");
  const isEdit = !!batch;

  const form = useForm<BatchFormValues>({
    resolver: zodResolver(batchSchema),
    defaultValues: {
      name: batch?.name ?? "",
      schoolId: batch?.schoolId ?? "",
      startDate: batch?.startDate ?? "",
      durationYears: batch?.durationYears ?? 1,
      description: batch?.description ?? "",
    },
  });

  useEffect(() => {
    form.reset({
      name: batch?.name ?? "",
      schoolId: batch?.schoolId ?? "",
      startDate: batch?.startDate ?? "",
      durationYears: batch?.durationYears ?? 1,
      description: batch?.description ?? "",
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [batch?.id]);

  function onSubmit(values: BatchFormValues) {
    const mutation = isEdit ? updateBatch : createBatch;
    mutation.mutate(values, {
      onSuccess: () => {
        toast.success(isEdit ? "Batch updated." : "Batch created.");
        onDone();
      },
      onError: (err) => toast.error(err instanceof Error ? err.message : "Could not save batch."),
    });
  }

  const isPending = createBatch.isPending || updateBatch.isPending;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-1 flex-col" noValidate>
        <div className="flex-1 space-y-4 overflow-y-auto px-4">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Batch Name</FormLabel>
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
                <FormLabel>School</FormLabel>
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
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="grid grid-cols-2 gap-3">
            <FormField
              control={form.control}
              name="startDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Start Date</FormLabel>
                  <FormControl>
                    <Input {...field} type="date" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="durationYears"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Duration (years)</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min={1}
                      max={4}
                      value={field.value}
                      onChange={(e) => field.onChange(Number(e.target.value))}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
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
        </div>
        <SheetFooter>
          <Button type="submit" disabled={isPending}>
            {isPending ? "Saving..." : isEdit ? "Save Changes" : "Create Batch"}
          </Button>
          <Button type="button" variant="outline" onClick={onDone}>
            Cancel
          </Button>
        </SheetFooter>
      </form>
    </Form>
  );
}
