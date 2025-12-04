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
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Loader2 } from "lucide-react";
import type { PayFineFormData, PayFineInput } from "../../types";
import { payFineSchema } from "../../types";

interface FormPayFineProps {
  onSubmit: (data: PayFineInput) => Promise<void>;
  isLoading?: boolean;
}

export const FormPayFine = ({
  onSubmit,
  isLoading = false,
}: FormPayFineProps) => {
  const form = useForm<PayFineFormData>({
    resolver: zodResolver(payFineSchema),
    defaultValues: {
      paidAt: new Date(),
      notes: "",
    },
  });

  const handleSubmit = async (data: PayFineFormData) => {
    await onSubmit(data);
    form.reset();
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="paidAt"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tanggal Pembayaran</FormLabel>
              <FormControl>
                <Input
                  type="datetime-local"
                  {...field}
                  value={
                    field.value
                      ? new Date(field.value).toISOString().slice(0, 16)
                      : ""
                  }
                  onChange={(e) =>
                    field.onChange(
                      e.target.value ? new Date(e.target.value) : undefined
                    )
                  }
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
              <FormLabel>Catatan Pembayaran</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Masukkan catatan pembayaran (opsional)"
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
          Bayar Denda
        </Button>
      </form>
    </Form>
  );
};
