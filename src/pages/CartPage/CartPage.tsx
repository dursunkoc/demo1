import { useCallback, type FC } from 'react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
  selectCartItems,
  selectCartTotal,
  selectCartCount,
  selectCartIsEmpty,
  removeItem,
  updateQuantity,
  clearCart,
} from '../../store/features/cart';
import { CartItemRow } from '../../components/CartItemRow';
import { CartSummary } from '../../components/CartSummary';
import styles from './CartPage.module.css';

export const CartPage: FC = () => {
  const dispatch = useAppDispatch();
  const items = useAppSelector(selectCartItems);
  const total = useAppSelector(selectCartTotal);
  const itemCount = useAppSelector(selectCartCount);
  const isEmpty = useAppSelector(selectCartIsEmpty);

  const handleIncrement = useCallback(
    (id: string) => {
      const item = items.find((i) => i.id === id);
      if (item) dispatch(updateQuantity({ id, quantity: item.quantity + 1 }));
    },
    [dispatch, items],
  );

  const handleDecrement = useCallback(
    (id: string) => {
      const item = items.find((i) => i.id === id);
      if (item) {
        if (item.quantity <= 1) {
          dispatch(removeItem(id));
        } else {
          dispatch(updateQuantity({ id, quantity: item.quantity - 1 }));
        }
      }
    },
    [dispatch, items],
  );

  const handleRemove = useCallback(
    (id: string) => dispatch(removeItem(id)),
    [dispatch],
  );

  const handleClearCart = useCallback(() => dispatch(clearCart()), [dispatch]);

  const handleCheckout = useCallback(() => {
    alert('Sipariş tamamlandı! (Demo)');
    dispatch(clearCart());
  }, [dispatch]);

  if (isEmpty) {
    return (
      <main className={styles.page}>
        <h1 className={styles.heading}>Sepetim</h1>
        <div className={styles.empty}>
          <p>Sepetinizde henüz ürün bulunmamaktadır.</p>
        </div>
      </main>
    );
  }

  return (
    <main className={styles.page}>
      <h1 className={styles.heading}>Sepetim</h1>
      <div className={styles.layout}>
        <section className={styles.itemList}>
          {items.map((item) => (
            <CartItemRow
              key={item.id}
              item={item}
              onIncrement={handleIncrement}
              onDecrement={handleDecrement}
              onRemove={handleRemove}
            />
          ))}
        </section>
        <aside className={styles.sidebar}>
          <CartSummary
            total={total}
            itemCount={itemCount}
            onClearCart={handleClearCart}
            onCheckout={handleCheckout}
          />
        </aside>
      </div>
    </main>
  );
};
