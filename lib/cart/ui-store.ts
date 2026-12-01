"use client";

import { create } from "zustand";

interface CartUiState {
  isOpen: boolean;
  /** Меняется, когда блюдо «долетело» до корзины — кнопка корзины подпрыгивает. */
  bumpKey: number;
  open: () => void;
  close: () => void;
  bump: () => void;
}

export const useCartUi = create<CartUiState>()((set) => ({
  isOpen: false,
  bumpKey: 0,
  open: () => set({ isOpen: true }),
  close: () => set({ isOpen: false }),
  bump: () => set((s) => ({ bumpKey: s.bumpKey + 1 })),
}));
