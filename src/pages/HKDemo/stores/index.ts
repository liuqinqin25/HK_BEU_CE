import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";

interface ConfigStore {
  mapPlayComplete: boolean;
  selectedDistrict: string;
  toggle: (key: keyof Omit<ConfigStore, "toggle" | "reset">) => void;
  setSelectedDistrict: (name: string) => void;
  reset: () => void;
}

export const useConfigStore = create<ConfigStore>()(
  subscribeWithSelector((set, _, store) => ({
    mapPlayComplete: false,
    selectedDistrict: "",

    toggle: (key) => set((s) => ({ [key]: !s[key] })),
    setSelectedDistrict: (name) => set({ selectedDistrict: name }),
    reset: () => set(store.getInitialState()),
  }))
);