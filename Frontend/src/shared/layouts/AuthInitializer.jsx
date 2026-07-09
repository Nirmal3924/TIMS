"use client";

import { useEffect } from "react";
import useAuthStore from "@/store/authStore";

export default function AuthInitializer({ children }) {
  const hydrateFromStorage = useAuthStore((state) => state.hydrateFromStorage);

  useEffect(() => {
    // Sync store from cookies/localStorage on initial mount
    console.log("🔄 [AuthInitializer] Hydrating authentication session...");
    hydrateFromStorage();
  }, [hydrateFromStorage]);

  return children;
}
