import { create } from "zustand";
import { BuildState, BikeModel, BuildStyle, Product } from "@/types";

interface BuilderActions {
  setBike: (bike: BikeModel) => void;
  setStyle: (style: BuildStyle) => void;
  togglePart: (part: Product) => void;
  calculateCosts: () => void;
  resetBuilder: () => void;
}

const INSTALLATION_RATE_MULTIPLIER = 0.05;
const BASE_SHIPPING = 150000;

export const useBuilderStore = create<BuildState & BuilderActions>((set, get) => ({
  selectedBike: null,
  selectedStyle: null,
  selectedParts: [],
  subtotal: 0,
  installationCost: 0,
  shippingCost: 0,
  total: 0,

  setBike: (bike) => set({ selectedBike: bike }),
  setStyle: (style) => set({ selectedStyle: style }),
  togglePart: (part) => {
    const { selectedParts } = get();
    const exists = selectedParts.find((p) => p.id === part.id);
    const updated = exists
      ? selectedParts.filter((p) => p.id !== part.id)
      : [...selectedParts, part];
    
    set({ selectedParts: updated });
    get().calculateCosts();
  },
  calculateCosts: () => {
    const { selectedParts } = get();
    const subtotal = selectedParts.reduce((sum, item) => sum + item.price, 0);
    const installationCost = Math.round(subtotal * INSTALLATION_RATE_MULTIPLIER);
    const shippingCost = selectedParts.length > 0 ? BASE_SHIPPING : 0;
    const total = subtotal + installationCost + shippingCost;
    
    set({ subtotal, installationCost, shippingCost, total });
  },
  resetBuilder: () => set({ selectedBike: null, selectedStyle: null, selectedParts: [], subtotal: 0, installationCost: 0, shippingCost: 0, total: 0 }),
}));