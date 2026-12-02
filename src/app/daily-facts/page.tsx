"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function DailyFactsRedirect() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/current-affairs");
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-500 text-xs">
      Loading TNPSC Daily Current Affairs &amp; Facts...
    </div>
  );
}
