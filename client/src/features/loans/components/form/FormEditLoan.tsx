import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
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
import type { UpdateLoanInput } from "../../types";

const formSchema = z.object({
  returnDate: z.string().optional(),
  status: z.enum(["ONGOING", "RETURNED", "OVERDUE", "ISSUE"]).optional(),
  notes: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

interface FormEditLoanProps {
  onSubmit: (data: UpdateLoanInput) => void;
  defaultValues?: Partial<UpdateLoanInput>;
  isLoading?: boolean;
}

export function FormEditLoan({
  onSubmit,
  defaultValues,
  isLoading = false,
}: FormEditLoanProps) {
  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      returnDate: defaultValues?.returnDate
        ? new Date(defaultValues.returnDate).toISOString().split("T")[0]
        : "",
      status: defaultValues?.status || undefined,
      notes: defaultValues?.notes || "",
    },
  });

  const handleSubmit = (data: FormData) => {
    const submitData: UpdateLoanInput = {
      returnDate: data.returnDate ? new Date(data.returnDate) : undefined,
      status: data.status,
      notes: data.notes || undefined,
    };
    onSubmit(submitData);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="returnDate"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tanggal Pengembalian</FormLabel>
              <FormControl>
                <Input
                  type="date"
                  {...field}
                  min={new Date().toISOString().split("T")[0]}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="status"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Status</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih status" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="ONGOING">Sedang Dipinjam</SelectItem>
                  <SelectItem value="RETURNED">Sudah Dikembalikan</SelectItem>
                  <SelectItem value="OVERDUE">Terlambat</SelectItem>
                  <SelectItem value="ISSUE">Ada Masalah</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Catatan</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Tambahkan catatan..."
                  className="resize-none"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-end space-x-2 pt-4">
          <Button type="submit" disabled={isLoading}>
            {isLoading ? "Menyimpan..." : "Simpan Perubahan"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
