import Link from "next/link";

interface AuthShellProps {
  title: string;
  description?: string;
  children: React.ReactNode;
}

export default function AuthShell({ title, description, children }: AuthShellProps) {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm">
        <Link href="/" className="inline-flex min-h-11 items-center text-lg font-semibold tracking-tight">
          FinSight
        </Link>

        <section className="card mt-4">
          <h1 className="text-xl font-semibold">{title}</h1>
          {description && (
            <p className="mt-1 text-sm text-muted-foreground">{description}</p>
          )}
          {children}
        </section>
      </div>
    </main>
  );
}
