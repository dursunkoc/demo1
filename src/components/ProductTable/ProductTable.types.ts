import type { Product } from '../../store/features/product/product.types';

export interface ProductTableProps {
  /** Tabloda gösterilecek ürün listesi */
  products: Product[];
  /** Sepete ekle callback'i */
  onAddToCart: (product: Product) => void;
  /** Sepette bulunan ürün id'leri kümesi */
  cartItemIds: Set<string>;
}
