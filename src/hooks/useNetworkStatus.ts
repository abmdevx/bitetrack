import { useContext } from "react";

import { NetworkStatusContext } from "@/contexts/NetworkStatusContext";

export function useNetworkStatus() {
  const context = useContext(NetworkStatusContext);
  if (!context) {
    throw new Error("useNetworkStatus must be used inside NetworkStatusProvider");
  }
  return context;
}
