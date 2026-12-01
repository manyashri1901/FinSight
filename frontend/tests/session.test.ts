// Security: one user's data must never be visible to the next.

import { beforeEach, describe, expect, it, vi } from "vitest";

const storage = new Map<string, string>();
let onStorage: (event: { key: string | null }) => void = () => {};

vi.stubGlobal("localStorage", {
  getItem: (key: string) => storage.get(key) ?? null,
  setItem: (key: string, value: string) => void storage.set(key, value),
  removeItem: (key: string) => void storage.delete(key),
});
vi.stubGlobal("window", {
  addEventListener: (type: string, listener: typeof onStorage) => {
    if (type === "storage") onStorage = listener;
  },
});

// ------------------------------------------------------------- fake backend

interface Call {
  method: string;
  path: string;
  token: string | null;
}

const calls: Call[] = [];
let respond: (call: Call) => Response | Promise<Response>;

vi.stubGlobal("fetch", (url: string, init: RequestInit) => {
  const headers = init.headers as Record<string, string>;
  const call = {
    method: init.method ?? "GET",
    path: new URL(url).pathname,
    token: headers.Authorization?.replace("Bearer ", "") ?? null,
  };
  calls.push(call);
  return Promise.resolve(respond(call));
});

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status });

const user = (name: string) => ({ id: 1, username: name, is_demo: false });

const txn = (title: string) => ({
  id: 1,
  title,
  amount: "10.00",
  category: "Other",
  type: "expense",
  transaction_date: "2026-11-01",
});

/** Serves the account that owns whichever token the request carries. */
function backend({ method, path, token }: Call): Response {
  if (path === "/auth/login") return json({ access_token: "token-b", user: user("B") });
  if (path === "/auth/demo") return json({ access_token: "token-demo", user: user("Demo") });
  if (path === "/transactions" && method === "POST") return json(txn("added"), 201);
  if (path === "/transactions") return json([txn(`private-${token}`)]);
  if (path.startsWith("/analytics/")) return json([{ owner: token }]);
  return json({ detail: "not found" }, 404);
}

const { useAuthStore, SESSION_ENDED_MESSAGE } = await import("@/store/auth-store");
const { useDashboardStore } = await import("@/store/dashboard-store");
const { api } = await import("@/services/api");

const data = () => useDashboardStore.getState();

function signInAsA() {
  storage.set("finsight_token", "token-a");
  useAuthStore.setState({ status: "authenticated", user: user("A") as never });
}

async function loadEverything() {
  await data().fetchTransactions();
  await data().fetchAnalytics();
}

function expectNoUserData() {
  expect(data().transactions).toEqual([]);
  expect(data().monthly).toEqual([]);
  expect(data().categories).toEqual([]);
  expect(data().status).toBe("idle");
  expect(data().analyticsStatus).toBe("idle");
}

/** A response that arrives only when the test says so. */
function deferred() {
  let release!: (response: Response) => void;
  const promise = new Promise<Response>((resolve) => (release = resolve));
  return { promise, release };
}

beforeEach(() => {
  storage.clear();
  calls.length = 0;
  respond = backend;
  data().reset();
  useAuthStore.setState({ user: null, status: "idle", error: null });
});

describe("switching accounts", () => {
  it("logout clears all of the user's data", async () => {
    signInAsA();
    await loadEverything();
    expect(data().transactions).toHaveLength(1);

    useAuthStore.getState().logout();

    expectNoUserData();
    expect(storage.has("finsight_token")).toBe(false);
  });

  it("logging in as someone else starts empty, even without a logout", async () => {
    signInAsA();
    await loadEverything();

    await useAuthStore.getState().login({ email: "b@x.com", password: "p", turnstile_token: "t" });

    expectNoUserData();
  });

  it("opening the demo starts empty", async () => {
    signInAsA();
    await loadEverything();

    await useAuthStore.getState().startDemo();

    expectNoUserData();
  });

  it("discards a slow response that arrives after logout", async () => {
    signInAsA();
    const slow = deferred();
    respond = () => slow.promise;
    const pending = [data().fetchTransactions(), data().fetchAnalytics()];

    useAuthStore.getState().logout();
    slow.release(json([txn("private-token-a")]));
    // A Response body can only be read once, so give the others their own
    await Promise.allSettled(pending);

    expectNoUserData();
  });

  it("clears data when another tab changes the account", async () => {
    signInAsA();
    await loadEverything();

    onStorage({ key: "finsight_token" });

    expectNoUserData();
    expect(useAuthStore.getState().status).toBe("idle");
  });
});

describe("expired or revoked tokens", () => {
  it("a 401 ends the session and explains why", async () => {
    signInAsA();
    await loadEverything();
    respond = () => json({ detail: "Could not validate credentials" }, 401);

    await expect(api.get("/transactions")).rejects.toThrow();

    expectNoUserData();
    expect(storage.has("finsight_token")).toBe(false);
    expect(useAuthStore.getState().status).toBe("unauthenticated");
    expect(useAuthStore.getState().error).toBe(SESSION_ENDED_MESSAGE);
  });

  it("a late 401 for an old token does not end the new session", async () => {
    signInAsA();
    const slow = deferred();
    respond = () => slow.promise;
    const pending = api.get("/transactions");

    storage.set("finsight_token", "token-b");
    slow.release(json({ detail: "expired" }, 401));

    await expect(pending).rejects.toThrow();
    expect(storage.get("finsight_token")).toBe("token-b");
  });

  it("sign-in requests never send the stored token", async () => {
    signInAsA();
    respond = () => json({ detail: "Invalid email or password" }, 401);

    await expect(api.post("/auth/login", {})).rejects.toThrow("Invalid email or password");

    expect(calls[0].token).toBeNull();
    expect(storage.get("finsight_token")).toBe("token-a");
  });
});

describe("chart data", () => {
  it("is reloaded after a transaction changes", async () => {
    signInAsA();
    await loadEverything();
    calls.length = 0;

    await data().addTransaction(txn("added") as never);

    await vi.waitFor(() =>
      expect(calls.map((c) => c.path).sort()).toEqual([
        "/analytics/category-breakdown",
        "/analytics/monthly-summary",
        "/transactions",
      ])
    );
  });

  it("is not overwritten by an older, slower response", async () => {
    signInAsA();
    const older = [deferred(), deferred()];
    let next = 0;
    respond = () => older[next++].promise;
    const first = data().fetchAnalytics();

    respond = () => json(["newer"]);
    await data().fetchAnalytics();
    older.forEach((d) => d.release(json(["older"])));
    await first;

    expect(data().monthly).toEqual(["newer"]);
  });
});
