"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { activeNavItem } from "@/constants/navigation";
import { useAuth } from "@/hooks/use-auth";
import { TransactionEditorProvider, useTransactionEditor } from "@/components/dashboard/transaction-editor";
import Sidebar from "@/components/layout/sidebar";
import TopBar from "@/components/layout/top-bar";
import { AddButton, TabBar } from "@/components/layout/tab-bar";

/**
 * Everything around a dashboard page: the sidebar (desktop and tablet), the top
 * bar and tab bar (phone), the demo notice and the add-transaction button.
 * It also sends visitors who aren't signed in to the login page.
 */
export default function DashboardShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isLoading, isAuthenticated, logout } = useAuth();
  // Set while the user is logging out on purpose, so the redirect below
  // doesn't send them to the login page instead of the home page
  const leaving = useRef(false);

  useEffect(() => {
    if (!isLoading && !isAuthenticated && !leaving.current) {
      router.replace("/login");
    }
  }, [isLoading, isAuthenticated, router]);

  if (isLoading || !isAuthenticated) {
    return (
      <main className="flex min-h-dvh items-center justify-center">
        <p className="text-muted-foreground">Loading…</p>
      </main>
    );
  }

  const isDemo = Boolean(user?.is_demo);

  const handleLogout = () => {
    leaving.current = true;
    logout();
    router.replace("/");
  };

  return (
    <TransactionEditorProvider readOnly={isDemo}>
      <Frame
        pathname={pathname}
        userName={user?.username}
        isDemo={isDemo}
        onLogout={handleLogout}
      >
        {children}
      </Frame>
    </TransactionEditorProvider>
  );
}

function Frame({
  pathname,
  userName,
  isDemo,
  onLogout,
  children,
}: {
  pathname: string;
  userName?: string;
  isDemo: boolean;
  onLogout: () => void;
  children: React.ReactNode;
}) {
  const { openCreate } = useTransactionEditor();
  const page = activeNavItem(pathname);
  const logoutLabel = isDemo ? "Exit demo" : "Log out";

  return (
    <>
      <Sidebar
        pathname={pathname}
        userName={userName}
        logoutLabel={logoutLabel}
        onLogout={onLogout}
      />

      <div className="md:pl-16 lg:pl-60">
        <TopBar
          title={page.label}
          userName={userName}
          isDemo={isDemo}
          logoutLabel={logoutLabel}
          onLogout={onLogout}
        />

        {/* On a phone the tab bar and the + button sit over the bottom of the page */}
        <main className="mx-auto max-w-6xl px-4 pb-[calc(9rem+env(safe-area-inset-bottom))] pt-4 md:px-8 md:pb-10 md:pt-8">
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <h1 className="hidden text-2xl font-semibold md:block">{page.label}</h1>
              <p className="text-base text-muted-foreground md:mt-1">{page.description}</p>
            </div>

            {!isDemo && (
              <button
                type="button"
                onClick={openCreate}
                className="btn btn-primary hidden shrink-0 md:inline-flex"
              >
                <Plus aria-hidden size={18} />
                Add transaction
              </button>
            )}
          </div>

          {isDemo && (
            <div className="card-highlight mb-4 flex flex-col gap-x-4 py-3 text-base sm:flex-row sm:items-center sm:justify-between">
              <p>Demo account with sample data. It&apos;s read-only.</p>
              <Link href="/signup" className="link-tap shrink-0 whitespace-nowrap">
                Create your own account
              </Link>
            </div>
          )}

          {children}
        </main>
      </div>

      <TabBar pathname={pathname} />
      {!isDemo && <AddButton onClick={openCreate} />}
    </>
  );
}
