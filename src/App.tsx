import { useState, useCallback } from 'react';
import { useAppDispatch, useAppSelector } from './store/hooks';
import { addItem, selectCartUniqueItemCount } from './store/features/cart';
import { Toast, useToast } from './components/Toast';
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
  const { message, isVisible, showToast } = useToast();

  const handleAddToCart = useCallback(
    (product: Product) => {
      const cartItem: CartItem = { ...product, quantity: 1 };
      dispatch(addItem(cartItem));
      showToast(`"${product.name}" sepete eklendi!`);
    },
    [dispatch, showToast],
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
        <ProductsPage onAddToCart={handleAddToCart} />
      )}
      {activePage === 'cart' && <CartPage />}
      <Toast message={message} isVisible={isVisible} />
    </div>
  );
}

export default App;
