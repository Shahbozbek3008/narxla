"use client";

import { useRouter } from "@/i18n/navigation";
import { REGION_COOKIE, type RegionSlug } from "@e-master/api";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

const YEAR = 60 * 60 * 24 * 365;

interface RegionProviderProps {
  initial: RegionSlug;
  children: ReactNode;
}

interface RegionState {
  region: RegionSlug;
  /** `refresh: false` when the caller navigates right after (the new page is fetched with the new cookie anyway). */
  setRegion: (next: RegionSlug, options?: { refresh?: boolean }) => void;
}

const RegionContext = createContext<RegionState | null>(null);

export function RegionProvider({ initial, children }: RegionProviderProps) {
  const router = useRouter();
  const [region, setState] = useState(initial);

  const setRegion = useCallback(
    (next: RegionSlug, { refresh = true }: { refresh?: boolean } = {}) => {
      setState(next);
      document.cookie = `${REGION_COOKIE}=${next}; path=/; max-age=${YEAR}; samesite=lax`;
      if (refresh) router.refresh();
    },
    [router],
  );

  const value = useMemo(() => ({ region, setRegion }), [region, setRegion]);
  return (
    <RegionContext.Provider value={value}>{children}</RegionContext.Provider>
  );
}

export function useRegion() {
  const value = useContext(RegionContext);
  if (!value) throw new Error("useRegion must be used inside <RegionProvider>");
  return value;
}
