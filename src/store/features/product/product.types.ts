export interface Product {
  /** Ürün benzersiz kimliği */
  id: string;
  /** Ürün adı */
  name: string;
  /** Ürün fiyatı (TL) */
  price: number;
}

export interface ProductState {
  /** Ürün listesi */
  items: Product[];
  /** Yükleniyor durumu */
  isLoading: boolean;
  /** Hata mesajı */
  error: string | null;
}
