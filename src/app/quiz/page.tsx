"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function QuizRedirect() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/mock-tests");
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-500 text-xs">
      Loading TNPSC Mock Tests &amp; Daily Practice...
    </div>
  );
}
