import type { FC } from 'react';
import type { ToastProps } from './Toast.types';
import styles from './Toast.module.css';

export const Toast: FC<ToastProps> = ({ message, isVisible }) => (
  <div className={`${styles.toast} ${isVisible ? '' : styles.hidden}`}>
    {message}
  </div>
);
