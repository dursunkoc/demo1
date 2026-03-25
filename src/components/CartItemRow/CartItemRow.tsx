import { memo, useCallback, type FC } from 'react';
import type { CartItemRowProps } from './CartItemRow.types';
import styles from './CartItemRow.module.css';

export const CartItemRow: FC<CartItemRowProps> = memo(({ item, onIncrement, onDecrement, onRemove }) => {
  const handleIncrement = useCallback(() => onIncrement(item.id), [item.id, onIncrement]);
  const handleDecrement = useCallback(() => onDecrement(item.id), [item.id, onDecrement]);
  const handleRemove = useCallback(() => onRemove(item.id), [item.id, onRemove]);

  const lineTotal = item.price * item.quantity;

  return (
    <div className={styles.row}>
      <div className={styles.info}>
        <span className={styles.name}>{item.name}</span>
        <span className={styles.unitPrice}>
          {item.price.toLocaleString('tr-TR', { style: 'currency', currency: 'TRY' })}
        </span>
      </div>
      <div className={styles.controls}>
        <button type="button" className={styles.qtyBtn} onClick={handleDecrement} aria-label="Adet azalt">
          −
        </button>
        <span className={styles.qty}>{item.quantity}</span>
        <button type="button" className={styles.qtyBtn} onClick={handleIncrement} aria-label="Adet artır">
          +
        </button>
      </div>
      <span className={styles.lineTotal}>
        {lineTotal.toLocaleString('tr-TR', { style: 'currency', currency: 'TRY' })}
      </span>
      <button type="button" className={styles.removeBtn} onClick={handleRemove} aria-label="Ürünü kaldır">
        ✕
      </button>
    </div>
  );
});

CartItemRow.displayName = 'CartItemRow';
