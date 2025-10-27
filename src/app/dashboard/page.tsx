import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { mockUserAndContent } from '@/lib/data';
import Recommendations from './recommendations';

export default function DashboardPage() {
  const { userProfile } = mockUserAndContent;

  return (
    <div className="grid gap-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold font-headline">Dashboard</h1>
        <p className="text-muted-foreground">
          Selamat datang kembali, {userProfile.role}! Berikut adalah ringkasan dan rekomendasi untukmu.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Placeholder cards for user stats - can be implemented later */}
        <Card>
          <CardHeader>
            <CardTitle>Progress Saya</CardTitle>
            <CardDescription>Modul Selesai</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold">12 / 20</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Kepahaman</CardTitle>
            <CardDescription>Lencana Diperoleh</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold">5</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Peran Saat Ini</CardTitle>
            <CardDescription>Kelas Anda</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold">{userProfile.role}</div>
          </CardContent>
        </Card>
      </div>
      
      <div>
        <h2 className="text-2xl font-bold font-headline mb-4">Rekomendasi AI Untukmu</h2>
        <Recommendations />
      </div>
    </div>
  );
}
