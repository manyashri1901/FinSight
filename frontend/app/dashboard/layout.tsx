import DashboardShell from "@/components/layout/dashboard-shell";

// One shell for every dashboard page. Because it stays mounted while you move
// between pages, the data loaded once is reused instead of fetched again.
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <DashboardShell>{children}</DashboardShell>;
}
