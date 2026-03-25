export interface CartItem {
  /** Ürün benzersiz kimliği */
  id: string;
  /** Ürün adı */
  name: string;
  /** Birim fiyat (TL) */
  price: number;
  /** Sepetteki adet */
  quantity: number;
}

export interface CartState {
  /** Sepet öğeleri */
  items: CartItem[];
  /** Yükleniyor durumu */
  isLoading: boolean;
  /** Hata mesajı */
  error: string | null;
}
