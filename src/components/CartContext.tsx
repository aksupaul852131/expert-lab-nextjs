'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import type { FirmwareItem } from '@/lib/types';
import McuChipSvg from './McuChipSvg';

const CART_KEY = 'expert_lab_cart';

interface CartContextValue {
  cart: FirmwareItem[];
  addToCart: (item: FirmwareItem, delayMs?: number) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  openCart: () => void;
  closeCart: () => void;
  buyNow: (item: FirmwareItem) => void;
  isCartOpen: boolean;
}

const CartContext = createContext<CartContextValue | null>(null);

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<FirmwareItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    try {
      const raw = localStorage.getItem(CART_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setCart(parsed);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const persist = (next: FirmwareItem[]) => {
    setCart(next);
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const addToCart = (item: FirmwareItem, delayMs = 460) => {
    if (!cart.some((c) => c.id === item.id)) {
      persist([...cart, item]);
    }
    if (delayMs > 0) {
      setTimeout(() => setIsCartOpen(true), delayMs);
    } else {
      setIsCartOpen(true);
    }
  };

  const removeFromCart = (id: string) => {
    persist(cart.filter((c) => c.id !== id));
  };

  const clearCart = () => persist([]);

  const buyNow = (item: FirmwareItem) => {
    if (!cart.some((c) => c.id === item.id)) {
      persist([...cart, item]);
    }
    setIsCartOpen(false);
    router.push('/checkout');
  };

  const total = cart.reduce((sum, item) => sum + item.priceInr, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        clearCart,
        openCart: () => setIsCartOpen(true),
        closeCart: () => setIsCartOpen(false),
        buyNow,
        isCartOpen,
      }}
    >
      {children}

      {/* Slide-in Cart Drawer */}
      <div
        className={`el-drawer-backdrop ${isCartOpen ? 'open' : ''}`}
        onClick={() => setIsCartOpen(false)}
      />
      <aside
        className={`el-drawer ${isCartOpen ? 'open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="elCartTitle"
        aria-hidden={!isCartOpen}
      >
        <div className="el-drawer-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <h3 id="elCartTitle">Your Cart</h3>
            <span className="el-drawer-count">
              {cart.length} item{cart.length === 1 ? '' : 's'}
            </span>
          </div>
          <button type="button" className="el-close-btn" onClick={() => setIsCartOpen(false)} aria-label="Close cart">
            &times;
          </button>
        </div>

        <div className="el-drawer-body">
          {cart.length === 0 ? (
            <div className="el-cart-empty">
              <div className="el-cart-empty-icon">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                  <circle cx="9" cy="21" r="1" />
                  <circle cx="20" cy="21" r="1" />
                  <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                </svg>
              </div>
              <h4>Your cart is empty</h4>
              <p>Add verified EEPROM dumps or MCU packages from the catalog to get started.</p>
              <button
                type="button"
                className="el-btn el-btn-primary el-btn-sm"
                onClick={() => {
                  setIsCartOpen(false);
                  router.push('/');
                }}
              >
                Browse Catalog
              </button>
            </div>
          ) : (
            cart.map((item) => (
              <div className="el-cart-item" key={item.id}>
                <Link
                  href={item.url}
                  className="el-cart-item-thumb"
                  onClick={() => setIsCartOpen(false)}
                  aria-label={item.title}
                >
                  <McuChipSvg mcu={item.mcu} uid={`cart_${item.id}`} size="sm" />
                </Link>
                <div className="el-cart-item-info">
                  <div className="el-cart-item-meta">
                    <span className="el-cart-item-brand">{item.brand}</span>
                    <span>&middot;</span>
                    <span>{item.mcu}</span>
                  </div>
                  <Link href={item.url} className="el-cart-item-title" onClick={() => setIsCartOpen(false)}>
                    {item.title}
                  </Link>
                  <div className="el-cart-item-bottom">
                    <span className="el-cart-item-price">₹{item.priceInr}</span>
                    <span className="el-cart-item-tag">Instant ZIP</span>
                  </div>
                </div>
                <button
                  type="button"
                  className="el-cart-remove"
                  onClick={() => removeFromCart(item.id)}
                  aria-label="Remove item"
                  title="Remove item"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                    <path d="M18 6L6 18M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="el-drawer-footer">
            <div className="el-cart-promo-hint">
              <span>Have a coupon? Use <strong>10LAB</strong> at checkout for 10% off.</span>
            </div>
            <div className="el-cart-summary-row">
              <span>Digital Delivery</span>
              <strong style={{ color: 'var(--el-accent)' }}>Instant Download</strong>
            </div>
            <div className="el-cart-summary-total">
              <span>Total Payable</span>
              <span>₹{total}</span>
            </div>
            <button
              type="button"
              className="el-btn el-btn-primary"
              style={{ width: '100%', minHeight: 46 }}
              onClick={() => {
                setIsCartOpen(false);
                router.push('/checkout');
              }}
            >
              Proceed to Checkout &rarr;
            </button>
          </div>
        )}
      </aside>
    </CartContext.Provider>
  );
}
