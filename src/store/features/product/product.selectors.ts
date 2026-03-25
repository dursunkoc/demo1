import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../../index';

export const selectProductItems = (state: RootState) => state.product.items;
export const selectProductIsLoading = (state: RootState) => state.product.isLoading;
export const selectProductError = (state: RootState) => state.product.error;

export const selectProductCount = createSelector(
  selectProductItems,
  (items) => items.length,
);
