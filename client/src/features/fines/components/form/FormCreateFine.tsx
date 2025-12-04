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
import type { CreateFineFormData, CreateFineInput } from "../../types";
import { FineType } from "../../types";
import { createFineSchema } from "../../types";

interface FormCreateFineProps {
  onSubmit: (data: CreateFineInput) => Promise<void>;
  isLoading?: boolean;
  loans?: Array<{
    id: number;
    asset: { name: string; code: string };
    user: { profile: { fullName: string } };
  }>;
  preselectedLoanId?: number;
}

export const FormCreateFine = ({
  onSubmit,
  isLoading = false,
  loans = [],
  preselectedLoanId,
}: FormCreateFineProps) => {
  const form = useForm<CreateFineFormData>({
    resolver: zodResolver(createFineSchema),
    defaultValues: {
      loanId: preselectedLoanId || undefined,
      type: undefined,
      description: "",
      amount: undefined,
    },
  });

  const handleSubmit = async (data: CreateFineFormData) => {
    await onSubmit({
      ...data,
      loanId: preselectedLoanId || Number(data.loanId),
      amount: data.amount ? Number(data.amount) : undefined,
    });
    if (!preselectedLoanId) {
      form.reset();
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="loanId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Peminjaman</FormLabel>
              <Select
                onValueChange={(value) => field.onChange(Number(value))}
                disabled={!!preselectedLoanId}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue
                      placeholder={
                        preselectedLoanId
                          ? loans.find((l) => l.id === preselectedLoanId)?.asset
                              .name +
                            " - " +
                            loans.find((l) => l.id === preselectedLoanId)?.user
                              .profile.fullName
                          : "Pilih peminjaman"
                      }
                    />
                  </SelectTrigger>
                </FormControl>
                {!preselectedLoanId && (
                  <SelectContent>
                    {loans.map((loan) => (
                      <SelectItem key={loan.id} value={loan.id.toString()}>
                        {loan.asset.name} ({loan.asset.code}) -{" "}
                        {loan.user.profile.fullName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                )}
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="type"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Jenis Denda</FormLabel>
              <Select onValueChange={field.onChange}>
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
              <FormLabel>Nominal (Opsional)</FormLabel>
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
          Buat Denda
        </Button>
      </form>
    </Form>
  );
};
