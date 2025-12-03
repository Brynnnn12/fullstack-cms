import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { AlertTriangle } from "lucide-react";
import { Link } from "react-router-dom";

interface ErrorPageProps {
  title?: string;
  description?: string;
  showHomeButton?: boolean;
}

export function ErrorPage({
  title = "Terjadi Kesalahan",
  description = "Maaf, halaman yang Anda cari tidak ditemukan atau terjadi kesalahan.",
  showHomeButton = true,
}: ErrorPageProps) {
  return (
    <div className="flex items-center justify-center min-h-screen p-4">
      <Card className="w-full max-w-md text-center">
        <CardHeader>
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
            <AlertTriangle className="h-6 w-6 text-red-600" />
          </div>
          <CardTitle className="text-2xl">{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {showHomeButton && (
            <Button asChild className="w-full">
              <Link to="/dashboard">Kembali ke Dashboard</Link>
            </Button>
          )}
          <Button variant="outline" asChild className="w-full">
            <Link to="/login">Ke Halaman Login</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
