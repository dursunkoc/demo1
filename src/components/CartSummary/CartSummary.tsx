import { memo, type FC } from 'react';
import type { CartSummaryProps } from './CartSummary.types';
import styles from './CartSummary.module.css';

export const CartSummary: FC<CartSummaryProps> = memo(({ total, itemCount, onClearCart, onCheckout }) => {
  return (
    <div className={styles.summary}>
      <h3 className={styles.title}>Sipariş Özeti</h3>
      <div className={styles.row}>
        <span>Toplam ürün</span>
        <span>{itemCount} adet</span>
      </div>
      <div className={styles.row}>
        <span>Ara toplam</span>
        <span className={styles.total}>
          {total.toLocaleString('tr-TR', { style: 'currency', currency: 'TRY' })}
        </span>
      </div>
      <button type="button" className={styles.checkoutBtn} onClick={onCheckout}>
        Siparişi Tamamla
      </button>
      <button type="button" className={styles.clearBtn} onClick={onClearCart}>
        Sepeti Temizle
      </button>
    </div>
  );
});

CartSummary.displayName = 'CartSummary';
