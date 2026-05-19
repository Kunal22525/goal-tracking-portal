import { Target, TrendingUp, CalendarCheck, CheckCircle2 } from "lucide-react";

const stats = [
  { label: "Active Goals", value: "0", icon: Target },
  { label: "Overall Progress", value: "0%", icon: TrendingUp },
  { label: "Check-ins Due", value: "0", icon: CalendarCheck },
  { label: "Pending Approvals", value: "0", icon: CheckCircle2 },
];

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Welcome back</h2>
        <p className="text-muted-foreground">
          Track your goals, quarterly check-ins, and performance progress.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border bg-card p-6 shadow-sm transition-shadow hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
              <stat.icon className="h-4 w-4 text-muted-foreground" />
            </div>
            <p className="mt-2 text-3xl font-bold">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="rounded-xl border bg-card p-6">
        <h3 className="font-semibold">Getting started</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          Goal tracking workflows and analytics modules are initialized.
          Database integration and live metrics are connected through Supabase services.
        </p>
      </div>
    </div>
  );
}
