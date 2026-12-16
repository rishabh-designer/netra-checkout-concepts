"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { PRODUCT_BASE } from "@/lib/case-route";

/* The root forwards to the product page on the client, so "/" itself answers
   200 (the preview pane's readiness check doesn't follow a server redirect). */
export default function Home() {
  const router = useRouter();
  useEffect(() => {
    router.replace(PRODUCT_BASE);
  }, [router]);
  return null;
}
