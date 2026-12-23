import { create } from "zustand";

interface WishlistState {
  productIds: string[];
  totalItems: number;
  setWishlist: (productIds: string[]) => void;
  addProduct: (productId: string) => void;
  removeProduct: (productId: string) => void;
  clearWishlist: () => void;
  hasProduct: (productId: string) => boolean;
}

export const useWishlistStore = create<WishlistState>((set, get) => ({
  productIds: [],
  totalItems: 0,
  setWishlist: (productIds) => {
    const uniqueIds = Array.from(new Set(productIds));
    set({ productIds: uniqueIds, totalItems: uniqueIds.length });
  },
  addProduct: (productId) => {
    set((state) => {
      if (state.productIds.includes(productId)) {
        return state;
      }
      const productIds = [...state.productIds, productId];
      return { productIds, totalItems: productIds.length };
    });
  },
  removeProduct: (productId) => {
    set((state) => {
      const productIds = state.productIds.filter((id) => id !== productId);
      return { productIds, totalItems: productIds.length };
    });
  },
  clearWishlist: () => {
    set({ productIds: [], totalItems: 0 });
  },
  hasProduct: (productId) => get().productIds.includes(productId),
}));
