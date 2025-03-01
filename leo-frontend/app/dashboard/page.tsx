import { DashboardLayout } from '@/components/ui/dashboard/dashboard-layout';

export default function Page() {
  return (
    <DashboardLayout>
      <div className="space-y-4">
        <h1 className="text-2xl font-bold">Dashboard Overview</h1>
        <p className="text-muted-foreground">
          home page, still thinking about what to put here
        </p>
      </div>
    </DashboardLayout>
  );
}