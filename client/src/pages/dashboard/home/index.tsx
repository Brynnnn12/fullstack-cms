import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Users, Package, BarChart3, Calendar, TrendingUp } from "lucide-react";
import { Bar, BarChart, XAxis, YAxis } from "recharts";
import { useAuthContext } from "@/hooks/useAuthContext";
import { useDashboard } from "@/features/dashboard/hooks/useDashboard";
import { Skeleton } from "@/components/ui/skeleton";
import type { ComponentType } from "react";

interface StatsCardProps {
  title: string;
  value: string;
  desc: string;
  icon: ComponentType<{ className?: string }>;
}

export function Home() {
  // 1. Cukup ambil user dari Context. Tidak perlu fetch ulang.
  const { user } = useAuthContext();
  const { stats, loading, error } = useDashboard();

  console.log("DATA USER SAAT INI:", user);
  // Ambil profile langsung dari object user
  const profile = user?.profile;

  // Tidak perlu useEffect untuk getProfile() lagi.
  // AuthProvider sudah menjamin user ter-load sebelum masuk sini (karena ProtectedRoute).

  const chartConfig = {
    peminjaman: {
      label: "Peminjaman",
      color: "hsl(var(--primary))", // Pakai variabel theme biar konsisten
    },
  };

  if (loading) {
    return (
      <div className="space-y-6 fade-in animate-in duration-500">
        {/* Welcome Message Skeleton */}
        <div className="text-center space-y-2">
          <Skeleton className="h-8 w-96 mx-auto" />
          <Skeleton className="h-4 w-64 mx-auto" />
          <div className="flex justify-center gap-4 mt-2">
            <Skeleton className="h-6 w-24 rounded-full" />
            <Skeleton className="h-6 w-32 rounded-full" />
          </div>
        </div>

        {/* Stats Cards Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-4 w-4 rounded" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-16 mb-2" />
                <Skeleton className="h-3 w-24" />
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Chart and Info Grid Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-7 gap-6">
          {/* Chart Card Skeleton */}
          <Card className="lg:col-span-4">
            <CardHeader>
              <Skeleton className="h-6 w-32" />
            </CardHeader>
            <CardContent className="pl-0">
              <Skeleton className="h-[300px] w-full" />
            </CardContent>
          </Card>

          {/* Info Card Skeleton */}
          <Card className="lg:col-span-3 flex flex-col">
            <CardHeader>
              <Skeleton className="h-6 w-28" />
            </CardHeader>
            <CardContent className="flex-1">
              <Skeleton className="h-16 w-full mb-4" />
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="flex items-start gap-3 p-3 rounded-lg"
                  >
                    <Skeleton className="mt-1 h-2 w-2 rounded-full shrink-0" />
                    <div>
                      <Skeleton className="h-4 w-24 mb-1" />
                      <Skeleton className="h-3 w-32" />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="text-center">
          <p className="text-red-600">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 fade-in animate-in duration-500">
      {/* Welcome Message */}
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">
          Selamat Datang,{" "}
          <span className="text-primary">
            {profile?.fullName || user?.email}
          </span>
          !
        </h1>
        <p className="text-muted-foreground">
          Dashboard utama aplikasi manajemen aset.
        </p>

        {profile && (
          <div className="flex justify-center gap-4 text-sm text-muted-foreground mt-2">
            <span className="bg-secondary px-3 py-1 rounded-full">
              🏢 {profile.department || "Umum"}
            </span>
            {profile.phoneNumber && (
              <span className="bg-secondary px-3 py-1 rounded-full">
                📞 {profile.phoneNumber}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Grid 3 kolom (Statistik Ringkas) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatsCard
          title="Total Aset"
          value={stats?.totalAssets.value.toString() || "0"}
          desc={`${stats?.totalAssets.change} ${stats?.totalAssets.changeDesc}`}
          icon={Package}
        />
        <StatsCard
          title="Aset Dipinjam"
          value={stats?.borrowedAssets.value.toString() || "0"}
          desc={`${stats?.borrowedAssets.percentage}% ${stats?.borrowedAssets.percentageDesc}`}
          icon={Users}
        />
        <StatsCard
          title="Peminjaman Bulan Ini"
          value={stats?.loansThisMonth.value.toString() || "0"}
          desc={`${stats?.loansThisMonth.change} ${stats?.loansThisMonth.changeDesc}`}
          icon={Calendar}
        />
      </div>

      {/* Grid 2 kolom di bawah */}
      <div className="grid grid-cols-1 lg:grid-cols-7 gap-6">
        {/* Chart Card (Lebar 4 kolom) */}
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              Tren Peminjaman
            </CardTitle>
          </CardHeader>
          <CardContent className="pl-0">
            <ChartContainer config={chartConfig} className="h-[300px] w-full">
              <BarChart data={stats?.monthlyTrends || []}>
                <XAxis
                  dataKey="month"
                  stroke="#888888"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#888888"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => `${value}`}
                />
                <ChartTooltip
                  cursor={{ fill: "transparent" }}
                  content={<ChartTooltipContent />}
                />
                <Bar
                  dataKey="peminjaman"
                  fill="var(--color-peminjaman)"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Info Card (Lebar 3 kolom) */}
        <Card className="lg:col-span-3 flex flex-col">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-primary" />
              Tentang Sistem
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1">
            <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
              Sistem Pinjam Aset ini dirancang untuk memudahkan pengelolaan
              inventaris dan pelacakan aset secara real-time.
            </p>
            <div className="space-y-4">
              <FeatureItem
                title="Manajemen Aset"
                desc="Tambah, edit, dan hapus data aset."
              />
              <FeatureItem
                title="Pelacakan"
                desc="Monitor status peminjaman real-time."
              />
              <FeatureItem
                title="Laporan"
                desc="Statistik penggunaan aset bulanan."
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// --- Komponen Kecil agar Kodingan Rapi (DRY) ---

function StatsCard({ title, value, desc, icon: Icon }: StatsCardProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <p className="text-xs text-muted-foreground">{desc}</p>
      </CardContent>
    </Card>
  );
}

function FeatureItem({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
      <div className="mt-1 h-2 w-2 rounded-full bg-primary shrink-0" />
      <div>
        <p className="text-sm font-medium">{title}</p>
        <p className="text-xs text-muted-foreground">{desc}</p>
      </div>
    </div>
  );
}
