import { useEffect, type FC } from 'react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { setProducts, selectProductItems, selectProductIsLoading } from '../../store/features/product';
import { MOCK_PRODUCTS } from '../../data/products.mock';
import { ProductTable } from '../../components/ProductTable';
import type { Product } from '../../store/features/product/product.types';

export interface ProductsPageProps {
  /** Sepete ürün ekleme callback'i */
  onAddToCart: (product: Product) => void;
  /** Sepette bulunan ürün id'leri kümesi */
  cartItemIds: Set<string>;
}

export const ProductsPage: FC<ProductsPageProps> = ({ onAddToCart, cartItemIds }) => {
  const dispatch = useAppDispatch();
  const products = useAppSelector(selectProductItems);
  const isLoading = useAppSelector(selectProductIsLoading);

  useEffect(() => {
    dispatch(setProducts(MOCK_PRODUCTS));
  }, [dispatch]);

  return (
    <main style={{ padding: '24px', maxWidth: '900px', margin: '0 auto' }}>
      <h1 style={{ marginBottom: '24px', fontSize: '1.5rem', fontWeight: 700, color: '#111827' }}>
        Ürünler
      </h1>
      {isLoading ? (
        <p>Yükleniyor...</p>
      ) : (
        <ProductTable products={products} onAddToCart={onAddToCart} cartItemIds={cartItemIds} />
      )}
    </main>
  );
};
