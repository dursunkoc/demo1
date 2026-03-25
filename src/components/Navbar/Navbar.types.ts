export interface NavItem {
  /** Menü item'ının etiketi */
  label: string;
  /** Menü item'ının yönlendireceği href */
  href: string;
}

export interface NavbarProps {
  /** Navbar'da gösterilecek menü item'ları */
  items: NavItem[];
  /** Sepetteki toplam ürün adedi (badge için) */
  cartCount: number;
  /** Aktif sayfa; 'products' | 'cart' */
  activePage: 'products' | 'cart';
  /** Sayfa değiştirme callback'i */
  onNavigate: (page: 'products' | 'cart') => void;
}
