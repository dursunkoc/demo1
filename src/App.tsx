import { useState, useCallback, useMemo } from 'react';
import { useAppDispatch, useAppSelector } from './store/hooks';
import {
  addItem,
  selectCartItems,
  selectCartUniqueItemCount,
} from './store/features/cart';
import { Navbar } from './components/Navbar';
import type { NavItem } from './components/Navbar';
import { ProductsPage } from './pages/ProductsPage';
import { CartPage } from './pages/CartPage';
import type { Product } from './store/features/product/product.types';
import type { CartItem } from './store/features/cart';

type Page = 'products' | 'cart';

const NAV_ITEMS: NavItem[] = [
  { label: 'Ana Sayfa', href: '/' },
  { label: 'Ürünler', href: '/urunler' },
  { label: 'İletişim', href: '/iletisim' },
];

function App() {
  const dispatch = useAppDispatch();
  const [activePage, setActivePage] = useState<Page>('products');
  const cartCount = useAppSelector(selectCartUniqueItemCount);
  const cartItems = useAppSelector(selectCartItems);

  const cartItemIds = useMemo(
    () => new Set(cartItems.map((item) => item.id)),
    [cartItems],
  );

  const handleAddToCart = useCallback(
    (product: Product) => {
      const cartItem: CartItem = { ...product, quantity: 1 };
      dispatch(addItem(cartItem));
    },
    [dispatch],
  );

  const handleNavigate = useCallback((page: Page) => setActivePage(page), []);

  return (
    <div>
      <Navbar
        items={NAV_ITEMS}
        cartCount={cartCount}
        activePage={activePage}
        onNavigate={handleNavigate}
      />
      {activePage === 'products' && (
        <ProductsPage onAddToCart={handleAddToCart} cartItemIds={cartItemIds} />
      )}
      {activePage === 'cart' && <CartPage />}
    </div>
  );
}

export default App;
