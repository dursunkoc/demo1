import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../../index';

export const selectCartItems = (state: RootState) => state.cart.items;
export const selectCartIsLoading = (state: RootState) => state.cart.isLoading;
export const selectCartError = (state: RootState) => state.cart.error;

export const selectCartTotal = createSelector(
  selectCartItems,
  (items) => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
);

export const selectCartCount = createSelector(
  selectCartItems,
  (items) => items.reduce((sum, item) => sum + item.quantity, 0),
);

export const selectCartIsEmpty = createSelector(
  selectCartItems,
  (items) => items.length === 0,
);

/** Sepetteki benzersiz (unique) ürün sayısını döner. */
export const selectCartUniqueItemCount = createSelector(
  selectCartItems,
  (items) => items.length,
);
