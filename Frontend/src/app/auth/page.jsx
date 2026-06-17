"use client";

import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";

function AuthRedirectHandler() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const mode = searchParams.get("mode");
    // Determine target path based on mode query parameter
    let targetPath = "/auth/login";
    if (mode === "register" || mode === "signup") {
      targetPath = "/auth/signup";
    } else if (mode === "forgot-password") {
      targetPath = "/auth/forgot-password";
    } else if (mode === "reset-password") {
      targetPath = "/auth/reset-password";
    }

    // Build the query string for any other parameters (e.g. redirect, reason)
    const newParams = new URLSearchParams(searchParams.toString());
    newParams.delete("mode"); // Remove mode since it's now represented by the sub-route path
    const queryString = newParams.toString();
    const finalUrl = queryString ? `${targetPath}?${queryString}` : targetPath;

    router.replace(finalUrl);
  }, [router, searchParams]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950">
      <Loader2 className="animate-spin text-indigo-500" size={36} />
    </div>
  );
}

export default function AuthPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-950">
          <Loader2 className="animate-spin text-indigo-500" size={36} />
        </div>
      }
    >
      <AuthRedirectHandler />
    </Suspense>
  );
}
