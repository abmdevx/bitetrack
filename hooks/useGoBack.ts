import { Href, useRouter } from "expo-router";

/**
 * `router.back()` does nothing when there is no history (e.g. after a page
 * refresh on web or when a screen is opened from a deep link). This falls back
 * to a sensible screen instead.
 */
export function useGoBack(fallback: Href = "/diary") {
  const router = useRouter();

  return () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace(fallback);
    }
  };
}
