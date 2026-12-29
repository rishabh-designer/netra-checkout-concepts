"use client";

import { useContext, useEffect } from "react";
import StateContext from "@/StateContext";
import { claimNetraSession } from "@netra/lib/storage";

/**
 * Ties BimaNetra's saved data to the signed-in client. When a different
 * client signs in, the previous client's data is cleared so it can't leak.
 */
export function useNetraSessionOwner() {
  const { currentClient } = useContext(StateContext) as { currentClient?: { id?: string | number } | null };
  const clientId = currentClient?.id;
  useEffect(() => {
    if (clientId === undefined || clientId === null || clientId === "") return;
    claimNetraSession(String(clientId));
  }, [clientId]);
}
