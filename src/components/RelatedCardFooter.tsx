'use client';

import React from 'react';
import type { FirmwareItem } from '@/lib/types';
import { useCart } from './CartContext';

export default function RelatedCardFooter({ item }: { item: FirmwareItem }) {
  const { cart, addToCart } = useCart();
  const inCart = cart.some((c) => c.id === item.id);

  return (
    <button
      type="button"
      className={`el-btn el-btn-outline el-btn-icon el-card-cart-btn ${inCart ? 'is-added' : ''}`}
      onClick={() => addToCart(item, inCart ? 0 : 460)}
      aria-label={inCart ? 'In Cart' : 'Add to Cart'}
      title={inCart ? 'In Cart' : 'Add to Cart'}
    >
      {inCart ? (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      ) : (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="9" cy="21" r="1" />
          <circle cx="19" cy="21" r="1" />
          <path d="M1 1h4l2.4 12.4a2 2 0 0 0 2 1.6h8.8a2 2 0 0 0 2-1.6L22 7H16" />
          <path d="M12 3v6M9 6h6" />
        </svg>
      )}
    </button>
  );
}
