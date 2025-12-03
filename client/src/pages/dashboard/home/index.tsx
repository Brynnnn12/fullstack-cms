import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Users, Package, BarChart3, Calendar, TrendingUp } from "lucide-react";
import { Bar, BarChart, XAxis, YAxis } from "recharts";
import { useAuthContext } from "@/hooks/useAuthContext";
import type { ComponentType } from "react";

// --- MOCK DATA (Nanti ini diganti API Call khusus Dashboard) ---
const chartData = [
  { month: "Jan", peminjaman: 12 },
  { month: "Feb", peminjaman: 19 },
  { month: "Mar", peminjaman: 15 },
  { month: "Apr", peminjaman: 25 },
  { month: "May", peminjaman: 22 },
  { month: "Jun", peminjaman: 28 },
];

const chartConfig = {
  peminjaman: {
    label: "Peminjaman",
    color: "hsl(var(--primary))", // Pakai variabel theme biar konsisten
  },
};

interface StatsCardProps {
  title: string;
  value: string;
  desc: string;
  icon: ComponentType<{ className?: string }>;
}

export function Home() {
  // 1. Cukup ambil user dari Context. Tidak perlu fetch ulang.
  const { user } = useAuthContext();

  console.log("DATA USER SAAT INI:", user);
  // Ambil profile langsung dari object user
  const profile = user?.profile;

  // Tidak perlu useEffect untuk getProfile() lagi.
  // AuthProvider sudah menjamin user ter-load sebelum masuk sini (karena ProtectedRoute).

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
          value="245"
          desc="+12 dari bulan lalu"
          icon={Package}
        />
        <StatsCard
          title="Aset Dipinjam"
          value="42"
          desc="17% dari total aset"
          icon={Users}
        />
        <StatsCard
          title="Peminjaman Bulan Ini"
          value="28"
          desc="+8 dari bulan lalu"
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
              <BarChart data={chartData}>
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
