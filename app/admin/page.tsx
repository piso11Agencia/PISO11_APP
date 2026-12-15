"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function AdminIndexPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/admin/clientes");
  }, [router]);

  return <div className="note">Redirigiendo a Clientes…</div>;
}
