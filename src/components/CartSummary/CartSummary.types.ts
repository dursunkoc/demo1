export interface CartSummaryProps {
  /** Toplam tutar (TL) */
  total: number;
  /** Toplam ürün adedi */
  itemCount: number;
  /** Sepeti temizleme callback'i */
  onClearCart: () => void;
  /** Siparişi tamamlama callback'i */
  onCheckout: () => void;
}
