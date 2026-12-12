'use client';

import React from 'react';
import Link from 'next/link';
import type { FirmwareItem } from '@/lib/types';
import { useCart } from './CartContext';

export default function RelatedCardFooter({ item }: { item: FirmwareItem }) {
  const { addToCart } = useCart();
  return (
    <div className="el-card-footer">
      <Link href={item.url} className="el-btn el-btn-primary el-card-detail-btn">
        <span>View Details</span>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 12h14" />
          <path d="m12 5 7 7-7 7" />
        </svg>
      </Link>
      <div className="el-card-actions">
        <button
          type="button"
          className="el-btn el-btn-outline el-btn-icon"
          onClick={() => addToCart(item)}
          aria-label="Add to Cart"
          title="Add to Cart"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="9" cy="21" r="1" />
            <circle cx="19" cy="21" r="1" />
            <path d="M1 1h4l2.4 12.4a2 2 0 0 0 2 1.6h8.8a2 2 0 0 0 2-1.6L22 7H16" />
            <path d="M12 3v6M9 6h6" />
          </svg>
        </button>
      </div>
    </div>
  );
}
