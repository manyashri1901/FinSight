import Link from "next/link";

export default function SignupPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-50 p-6">

      <section className="w-full max-w-md bg-white rounded-2xl shadow p-8">

        <h1 className="text-3xl font-bold text-slate-900 text-center">
          Create Your FinSight Account
        </h1>

        <p className="text-slate-600 text-center mt-2">
          Start managing your financial future
        </p>


        <form className="mt-8 space-y-4">

          <div>
            <label className="block text-sm font-medium">
              Full Name
            </label>

            <input
              type="text"
              placeholder="Enter your name"
              className="mt-2 w-full rounded-lg border p-3 outline-none"
            />
          </div>


          <div>
            <label className="block text-sm font-medium">
              Email
            </label>

            <input
              type="email"
              placeholder="Enter your email"
              className="mt-2 w-full rounded-lg border p-3 outline-none"
            />
          </div>


          <div>
            <label className="block text-sm font-medium">
              Password
            </label>

            <input
              type="password"
              placeholder="Create password"
              className="mt-2 w-full rounded-lg border p-3 outline-none"
            />
          </div>


          <div>
            <label className="block text-sm font-medium">
              Confirm Password
            </label>

            <input
              type="password"
              placeholder="Confirm password"
              className="mt-2 w-full rounded-lg border p-3 outline-none"
            />
          </div>


          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700"
          >
            Create Account
          </button>

        </form>


        <p className="text-center text-sm text-slate-600 mt-6">

          Already have an account?{" "}

          <Link
            href="/login"
            className="text-blue-600 font-semibold"
          >
            Login
          </Link>

        </p>


      </section>

    </main>
  );
}