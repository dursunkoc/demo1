import type { FC } from 'react';
import type { NavbarProps } from './Navbar.types';
import styles from './Navbar.module.css';

export const Navbar: FC<NavbarProps> = ({ items, cartCount, activePage, onNavigate }) => {
  return (
    <nav className={styles.navbar}>
      <div className={styles.brand}>VIBE CODED UI</div>
      <ul className={styles.navList}>
        {items.map((item) => (
          <li key={item.href} className={styles.navItem}>
            <a href={item.href} className={styles.navLink}>
              {item.label}
            </a>
          </li>
        ))}
      </ul>
      <button
        type="button"
        className={`${styles.cartBtn} ${activePage === 'cart' ? styles.cartBtnActive : ''}`}
        onClick={() => onNavigate(activePage === 'cart' ? 'products' : 'cart')}
        aria-label={`Sepet, ${cartCount} adet`}
      >
        🛒
        {cartCount > 0 && (
          <span className={styles.badge}>{cartCount > 99 ? '99+' : cartCount}</span>
        )}
      </button>
    </nav>
  );
};
