import { useNetworkState } from "expo-network";
import {
  createContext,
  type PropsWithChildren,
} from "react";

type NetworkStatus = {
  isOffline: boolean;
};

export const NetworkStatusContext = createContext<NetworkStatus | undefined>(
  undefined,
);

export function NetworkStatusProvider({ children }: PropsWithChildren) {
  const state = useNetworkState();
  const isOffline =
    state.isConnected === false || state.isInternetReachable === false;

  return (
    <NetworkStatusContext.Provider value={{ isOffline }}>
      {children}
    </NetworkStatusContext.Provider>
  );
}
