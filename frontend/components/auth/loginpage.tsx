import Link from "next/link";

export default function LoginPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-50 p-6">

      <section className="w-full max-w-md bg-white rounded-2xl shadow p-8">

        <h1 className="text-3xl font-bold text-slate-900 text-center">
          Welcome Back to FinSight
        </h1>

        <p className="text-slate-600 text-center mt-2">
          Login to access your financial dashboard
        </p>


        <form className="mt-8 space-y-5">


          <div>
            <label className="block text-sm font-medium text-slate-700">
              Email
            </label>

            <input
              type="email"
              placeholder="Enter your email"
              className="mt-2 w-full rounded-lg border border-slate-300 p-3 outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>



          <div>

            <label className="block text-sm font-medium text-slate-700">
              Password
            </label>

            <input
              type="password"
              placeholder="Enter your password"
              className="mt-2 w-full rounded-lg border border-slate-300 p-3 outline-none focus:ring-2 focus:ring-blue-500"
            />

          </div>



          <div className="flex justify-between items-center text-sm">

            <label className="flex items-center gap-2">

              <input type="checkbox" />

              Remember me

            </label>


            <Link
              href="#"
              className="text-blue-600"
            >
              Forgot Password?
            </Link>

          </div>



          <button
            type="submit"
            className="w-full rounded-lg bg-blue-600 py-3 text-white font-semibold hover:bg-blue-700"
          >
            Login
          </button>


        </form>



        <p className="mt-6 text-center text-sm text-slate-600">

          Don't have an account?{" "}

          <Link
            href="/signup"
            className="text-blue-600 font-semibold"
          >
            Create Account
          </Link>

        </p>


      </section>

    </main>
  );
}