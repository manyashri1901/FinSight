import type { NextConfig } from "next";
import { PHASE_PRODUCTION_BUILD } from "next/constants";

// Cloudflare's published dummy site keys
const TURNSTILE_TEST_KEY = /^[123]x0000/;

/**
 * NEXT_PUBLIC_* values are baked into the JavaScript at build time, so a
 * missing or wrong one only shows up after deployment. Fail the build instead.
 */
function checkBuildEnvironment() {
  // True while building on the hosting platform, not on a developer's machine
  const hosted = Boolean(process.env.VERCEL || process.env.RENDER);
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "";
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";
  const problems: string[] = [];

  if (!/^https?:\/\/[^/\s]+/.test(apiUrl)) {
    problems.push(
      "NEXT_PUBLIC_API_URL must be the backend's full URL, such as https://your-backend.onrender.com"
    );
  } else if (hosted && !/^https:\/\/(?!localhost|127\.0\.0\.1)/.test(apiUrl)) {
    problems.push("NEXT_PUBLIC_API_URL must be a public https:// address here");
  }

  if (!siteKey) {
    problems.push("NEXT_PUBLIC_TURNSTILE_SITE_KEY is not set");
  } else if (hosted && TURNSTILE_TEST_KEY.test(siteKey)) {
    problems.push(
      "NEXT_PUBLIC_TURNSTILE_SITE_KEY is a Cloudflare test key. Use your real site key."
    );
  }

  if (problems.length > 0) {
    throw new Error(`Build configuration:\n- ${problems.join("\n- ")}`);
  }
}

export default function config(phase: string): NextConfig {
  if (phase === PHASE_PRODUCTION_BUILD) {
    checkBuildEnvironment();
  }

  return {
    // Only the Docker image runs the standalone server; "npm start" and
    // Vercel need the normal build
    output: process.env.BUILD_STANDALONE === "true" ? "standalone" : undefined,
  };
}
