"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { Data } from "./types";
import { seedData } from "./seed";

const STORAGE_KEY = "study-tracking-portal-v1";

interface StoreContextValue {
  data: Data | null;
  update: (fn: (draft: Data) => Data) => void;
  replace: (next: Data) => void;
}

const StoreContext = createContext<StoreContextValue>({
  data: null,
  update: () => {},
  replace: () => {},
});

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<Data | null>(null);

  // Load once on mount (client only — avoids hydration mismatch)
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      setData(raw ? (JSON.parse(raw) as Data) : seedData());
    } catch {
      setData(seedData());
    }
  }, []);

  // Persist on every change
  useEffect(() => {
    if (data) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      } catch {
        // storage full / unavailable — keep working in memory
      }
    }
  }, [data]);

  const update = useCallback((fn: (draft: Data) => Data) => {
    setData((d) => (d ? fn(structuredClone(d)) : d));
  }, []);

  const replace = useCallback((next: Data) => setData(next), []);

  return (
    <StoreContext.Provider value={{ data, update, replace }}>
      {children}
    </StoreContext.Provider>
  );
}

export const useStore = () => useContext(StoreContext);
