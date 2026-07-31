"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import TurnstileWidget from "@/components/auth/turnstile-widget";

export default function SignupPage() {
  const router = useRouter();
  const { signup, isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      router.replace("/dashboard");
    }
  }, [isAuthenticated, router]);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (!turnstileToken) {
      setError("Please complete the verification challenge.");
      return;
    }

    setLoading(true);
    try {
      await signup({ username, email, password, turnstile_token: turnstileToken });
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center p-6">

      <section className="w-full max-w-md rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl shadow-2xl shadow-emerald-500/10 p-8">


        <h1 className="text-3xl font-bold text-slate-100 text-center">
          Create Your FinSight Account
        </h1>


        <p className="text-slate-400 text-center mt-2">
          Start managing your financial future
        </p>



        <form onSubmit={handleSubmit} className="mt-8 space-y-4">

          {error && (
            <div className="rounded-lg bg-red-500/10 border border-red-500/30 p-3 text-sm text-red-400 text-center">
              {error}
            </div>
          )}

          {/* Full Name */}

          <div>

            <label className="block text-sm font-medium text-slate-300">
              Full Name
            </label>

            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your name"
              required
              minLength={3}
              maxLength={50}
              className="mt-2 w-full rounded-lg border border-white/10 bg-white/6 p-3 text-slate-100 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
            />

          </div>



          {/* Email */}

          <div>

            <label className="block text-sm font-medium text-slate-300">
              Email
            </label>

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
              className="mt-2 w-full rounded-lg border border-white/10 bg-white/6 p-3 text-slate-100 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
            />

          </div>




          {/* Password */}

          <div>

            <label className="block text-sm font-medium text-slate-300">
              Password
            </label>


            <div className="relative">

              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create password"
                required
                minLength={8}
                className="mt-2 w-full rounded-lg border border-white/10 bg-white/6 p-3 pr-12 text-slate-100 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
              />


              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-5 text-slate-400 hover:text-slate-200 transition-colors"
              >

                {showPassword ? (
                  <EyeOff size={20}/>
                ) : (
                  <Eye size={20}/>
                )}

              </button>


            </div>


          </div>





          {/* Confirm Password */}

          <div>

            <label className="block text-sm font-medium text-slate-300">
              Confirm Password
            </label>


            <div className="relative">


              <input
                type={showConfirmPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm password"
                required
                className="mt-2 w-full rounded-lg border border-white/10 bg-white/6 p-3 pr-12 text-slate-100 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
              />


              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-5 text-slate-400 hover:text-slate-200 transition-colors"
              >

                {showConfirmPassword ? (
                  <EyeOff size={20}/>
                ) : (
                  <Eye size={20}/>
                )}

              </button>


            </div>


          </div>


          {/* Turnstile verification */}
          <div>
            <TurnstileWidget
              onVerify={setTurnstileToken}
              onExpire={() => setTurnstileToken("")}
            />
          </div>


          <button
            type="submit"
            disabled={loading || !turnstileToken}
            className="w-full bg-emerald-500 text-[#04120c] py-3 rounded-lg shadow-lg shadow-emerald-500/30 transition-all hover:bg-emerald-600 hover:shadow-emerald-500/40 disabled:opacity-60 disabled:shadow-none"
          >
            {loading ? "Creating account..." : "Create Account"}
          </button>



        </form>





        <p className="text-center text-sm text-slate-400 mt-6">

          Already have an account?{" "}

          <Link
            href="/login"
            className="text-emerald-400 hover:text-emerald-300 font-semibold transition-colors"
          >
            Login
          </Link>


        </p>



      </section>


    </main>
  );
}
