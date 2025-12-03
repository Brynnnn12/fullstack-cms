import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Link, useNavigate } from "react-router-dom";
import { login as loginApi } from "../../hooks/useAuth"; // Rename biar gak bingung sama fungsi context
import { useAuthContext } from "@/hooks/useAuthContext"; // Import dari file hook terpisah
import { AxiosError } from "axios";
import toast from "react-hot-toast";

const loginSchema = z.object({
  email: z.string().email("Email tidak valid"),
  password: z.string().min(6, "Password minimal 6 karakter"),
});

type LoginFormData = z.infer<typeof loginSchema>;

export function LoginForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  // Ambil fungsi login dari Context
  const { login } = useAuthContext();

  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true);
    setError(null);
    try {
      // 1. Panggil API Login
      const response = await loginApi(data.email, data.password);

      if (response.success && response.data) {
        const { token, user } = response.data;

        // 2. Simpan ke Context (Context akan otomatis simpan ke localStorage)
        login(token, user);

        // 3. Tampilkan toast sukses
        toast.success("Login berhasil!");

        // 4. Redirect
        // Tips: Gunakan replace: true agar user tidak bisa back ke login
        navigate("/dashboard", { replace: true });
      } else {
        setError(response.message || "Login gagal");
      }
    } catch (err: unknown) {
      let errorMessage = "Terjadi kesalahan";

      if (err instanceof AxiosError) {
        // Ambil pesan spesifik dari backend jika ada
        errorMessage = err.response?.data?.message || err.message;
      } else if (err instanceof Error) {
        errorMessage = err.message;
      }

      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Masuk Ke Akun</CardTitle>
        <CardDescription>
          Masukkan email Anda di bawah untuk masuk ke akun Anda
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="m@example.com"
                      type="email"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Password</FormLabel>
                  <FormControl>
                    <Input placeholder="Password" type="password" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? "Sedang Masuk..." : "Masuk"}
            </Button>
          </form>
        </Form>
        {error && (
          <div className="bg-red-50 text-red-500 text-sm p-3 rounded mt-4 text-center border border-red-200">
            {error}
          </div>
        )}
      </CardContent>
      <CardFooter className="flex justify-center">
        <Button variant="link" asChild>
          <Link to="/register">Belum punya akun? Daftar</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
