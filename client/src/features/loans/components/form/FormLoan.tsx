import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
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
import type { CreateLoanInput } from "../../types";

const formSchema = z.object({
  dueDate: z.string().min(1, "Tanggal pengembalian wajib diisi"),
  notes: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

interface FormLoanProps {
  onSubmit: (data: CreateLoanInput) => void;
  assetId: number;
  assetName: string;
  assetCode: string;
  isLoading?: boolean;
}

export function FormLoan({
  onSubmit,
  assetId,
  assetName,
  assetCode,
  isLoading = false,
}: FormLoanProps) {
  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      dueDate: "",
      notes: "",
    },
  });

  const handleSubmit = (data: FormData) => {
    const submitData: CreateLoanInput = {
      assetId,
      dueDate: new Date(data.dueDate),
      notes: data.notes || undefined,
    };
    onSubmit(submitData);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
        {/* Asset Info - Read Only */}
        <div className="space-y-2">
          <FormLabel className="text-sm font-medium">
            Asset yang Dipinjam
          </FormLabel>
          <div className="p-3 bg-gray-50 rounded-md border">
            <div className="font-medium">{assetName}</div>
            <div className="text-sm text-gray-600">Kode: {assetCode}</div>
          </div>
        </div>

        <FormField
          control={form.control}
          name="dueDate"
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
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Catatan (Opsional)</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Tambahkan catatan jika diperlukan..."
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
            {isLoading ? "Memproses..." : "Pinjam Asset"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
