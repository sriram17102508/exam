"use client";

import { useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";

function RedirectToLogin() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const inviteToken = searchParams.get("invite") || "";

  useEffect(() => {
    router.replace(inviteToken ? `/auth/login?invite=${encodeURIComponent(inviteToken)}` : "/auth/login");
  }, [router, inviteToken]);

  return (
    <div className="min-h-screen bg-[#F5F7FA] flex items-center justify-center text-xs text-slate-500">
      Redirecting to Sign In...
    </div>
  );
}

export default function UserRegisterPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F5F7FA] flex items-center justify-center text-xs text-slate-500">Redirecting to Sign In...</div>}>
      <RedirectToLogin />
    </Suspense>
  );
}
