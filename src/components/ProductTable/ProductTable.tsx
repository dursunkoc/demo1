import { memo, useCallback, type FC } from 'react';
import type { Product } from '../../store/features/product/product.types';
import type { ProductTableProps } from './ProductTable.types';
import styles from './ProductTable.module.css';

export const ProductTable: FC<ProductTableProps> = memo(({ products, onAddToCart, cartItemIds }) => {
  const handleAddToCart = useCallback(
    (product: Product) => () => onAddToCart(product),
    [onAddToCart],
  );

  if (products.length === 0) {
    return <p className={styles.empty}>Gösterilecek ürün bulunamadı.</p>;
  }

  return (
    <div className={styles.gallery}>
      {products.map((product) => (
        <div key={product.id} className={styles.card}>
          <span className={styles.cardId}>#{product.id}</span>
          <h3 className={styles.cardName}>{product.name}</h3>
          <p className={styles.cardPrice}>
            {product.price.toLocaleString('tr-TR', {
              style: 'currency',
              currency: 'TRY',
            })}
          </p>
          <button
            type="button"
            className={cartItemIds.has(product.id) ? styles.addedBtn : styles.addBtn}
            onClick={handleAddToCart(product)}
          >
            {cartItemIds.has(product.id) ? '✓ Sepete Eklendi' : 'Sepete Ekle'}
          </button>
        </div>
      ))}
    </div>
  );
});

ProductTable.displayName = 'ProductTable';
