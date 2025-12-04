import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Loader2 } from "lucide-react";
import type { UpdateFineFormData, UpdateFineInput } from "../../types";
import { FineType } from "../../types";
import { updateFineSchema } from "../../types";

interface FormEditFineProps {
  onSubmit: (data: UpdateFineInput) => Promise<void>;
  defaultValues?: Partial<UpdateFineFormData>;
  isLoading?: boolean;
}

export const FormEditFine = ({
  onSubmit,
  defaultValues = {},
  isLoading = false,
}: FormEditFineProps) => {
  const form = useForm<UpdateFineFormData>({
    resolver: zodResolver(updateFineSchema),
    defaultValues: {
      amount: defaultValues.amount ?? undefined,
      type: defaultValues.type ?? undefined,
      description: defaultValues.description || "",
    },
  });

  const handleSubmit = async (data: UpdateFineFormData) => {
    await onSubmit(data);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="type"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Jenis Denda</FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih jenis denda" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value={FineType.LATE}>Terlambat</SelectItem>
                  <SelectItem value={FineType.DAMAGE}>Kerusakan</SelectItem>
                  <SelectItem value={FineType.LOSS}>Kehilangan</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="amount"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nominal</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  placeholder="Masukkan nominal denda"
                  {...field}
                  onChange={(e) =>
                    field.onChange(
                      e.target.value ? Number(e.target.value) : undefined
                    )
                  }
                  value={field.value ?? ""}
                />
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
              <FormLabel>Deskripsi</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Masukkan deskripsi denda"
                  className="resize-none"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" disabled={isLoading} className="w-full">
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Perbarui Denda
        </Button>
      </form>
    </Form>
  );
};
