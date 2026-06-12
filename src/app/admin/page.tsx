import AppShell from "@/components/layout/AppShell";

const stats = [
  { label: "Total videos", value: "248" },
  { label: "Total views", value: "1.2M" },
  { label: "Subscribers", value: "34.5K" },
  { label: "Watch time (hrs)", value: "82.1K" },
];

export default function AdminPage() {
  return (
    <AppShell>
      <div className="px-4 py-6">
        <h1 className="text-xl font-bold text-foreground">Admin Dashboard</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Overview of your channel performance.
        </p>

        <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-border bg-surface p-5"
            >
              <p className="text-sm text-muted-foreground">{stat.label}</p>
              <p className="mt-2 text-2xl font-bold text-foreground">
                {stat.value}
              </p>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
