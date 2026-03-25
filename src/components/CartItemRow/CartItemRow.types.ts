import type { CartItem } from '../../store/features/cart/cart.types';

export interface CartItemRowProps {
  /** Sepet öğesi verisi */
  item: CartItem;
  /** Adet artırma callback'i */
  onIncrement: (id: string) => void;
  /** Adet azaltma callback'i */
  onDecrement: (id: string) => void;
  /** Öğeyi sepetten kaldırma callback'i */
  onRemove: (id: string) => void;
}
