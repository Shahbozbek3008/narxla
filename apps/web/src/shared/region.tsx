"use client";

import { useRouter } from "@/i18n/navigation";
import { ALL_DISTRICTS, DISTRICT_COOKIE, REGION_COOKIE, type RegionSlug } from "@e-master/api";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

const YEAR = 60 * 60 * 24 * 365;

const writeCookie = (name: string, value: string) => {
  document.cookie = `${name}=${value}; path=/; max-age=${YEAR}; samesite=lax`;
};

interface RegionProviderProps {
  initial: RegionSlug;
  initialDistrict: string;
  children: ReactNode;
}

type SetOptions = {
  /** `false` when the caller navigates right after (the new page is fetched with the new cookies anyway). */
  refresh?: boolean;
};

interface RegionState {
  region: RegionSlug;
  /** Saved district inside `region`; `ALL_DISTRICTS` = the whole region. Catalogues use it as their default filter. */
  district: string;
  /** Saves region + district site-wide; no navigation. */
  setLocation: (region: RegionSlug, district: string, options?: SetOptions) => void;
  /** Switches region and clears the district (a district belongs to one region). */
  setRegion: (next: RegionSlug, options?: SetOptions) => void;
}

const RegionContext = createContext<RegionState | null>(null);

export function RegionProvider({ initial, initialDistrict, children }: RegionProviderProps) {
  const router = useRouter();
  const [location, setState] = useState({ region: initial, district: initialDistrict });

  const setLocation = useCallback(
    (region: RegionSlug, district: string, { refresh = true }: SetOptions = {}) => {
      setState({ region, district });
      writeCookie(REGION_COOKIE, region);
      writeCookie(DISTRICT_COOKIE, district);
      if (refresh) router.refresh();
    },
    [router],
  );

  const setRegion = useCallback(
    (next: RegionSlug, options?: SetOptions) => setLocation(next, ALL_DISTRICTS, options),
    [setLocation],
  );

  const value = useMemo(
    () => ({ region: location.region, district: location.district, setLocation, setRegion }),
    [location, setLocation, setRegion],
  );
  return (
    <RegionContext.Provider value={value}>{children}</RegionContext.Provider>
  );
}

export function useRegion() {
  const value = useContext(RegionContext);
  if (!value) throw new Error("useRegion must be used inside <RegionProvider>");
  return value;
}
