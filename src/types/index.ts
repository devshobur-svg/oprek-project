export type BikeModel = "NMAX" | "AEROX" | "ADV160" | "PCX" | "XMAX";
export type BuildStyle = "Adventure" | "Rally" | "Dakar" | "Touring" | "Premium";
export type PartCategory = "Body Kit" | "Windshield" | "Crash Bar" | "Side Box" | "Top Box" | "Fog Lamp" | "Hand Guard" | "Seat Touring";

export interface Product {
  id: string;
  name: string;
  category: PartCategory;
  bikeModel: BikeModel[];
  price: number;
  rating: number;
  images: string[];
  specs: Record<string, string>;
  installationGuide: string;
  isAvailable: boolean;
}

export interface BuildState {
  selectedBike: BikeModel | null;
  selectedStyle: BuildStyle | null;
  selectedParts: Product[];
  subtotal: number;
  installationCost: number;
  shippingCost: number;
  total: number;
}