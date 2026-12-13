'use client';

import React, { useEffect, useState } from 'react';
import type { FirmwareItem } from '@/lib/types';
import { useCart } from './CartContext';

export default function FirmwareDetailActions({ item }: { item: FirmwareItem }) {
  const { cart, addToCart, buyNow } = useCart();
  const [shareOpen, setShareOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const inCart = cart.some((c) => c.id === item.id);
  const [shareUrl, setShareUrl] = useState(item.url);
  const [canNativeShare, setCanNativeShare] = useState(false);

  useEffect(() => {
    setShareUrl(window.location.href);
    setCanNativeShare(typeof navigator !== 'undefined' && typeof navigator.share === 'function');
  }, []);
  const shareTitle = `${item.brand} — ${item.title}`;
  const shareText = `${shareTitle}\nFile: ${item.fileName}\n${shareUrl}`;
  const encText = encodeURIComponent(`${shareTitle} (${item.fileName}) `);
  const encUrl = encodeURIComponent(shareUrl);
  const encBody = encodeURIComponent(shareText);

  const handleShareClick = () => {
    const isMobile = typeof navigator !== 'undefined' && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    if (isMobile && typeof navigator !== 'undefined' && navigator.share) {
      navigator.share({ title: shareTitle, text: `${shareTitle} — ${item.fileName}`, url: shareUrl }).catch(() => {
        setShareOpen(true);
      });
    } else {
      setShareOpen(true);
    }
  };

  const handleCopy = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(shareText).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <>
      <div className="el-buy-actions">
        <button type="button" className="el-btn el-btn-primary" style={{ width: '100%' }} onClick={() => buyNow(item)}>
          Download
        </button>
        <button
          type="button"
          className={`el-btn el-btn-outline ${inCart ? 'is-added' : ''}`}
          style={{ width: '100%' }}
          onClick={() => addToCart(item, inCart ? 0 : 460)}
        >
          {inCart ? '✓ Added to Cart' : 'Add to Cart'}
        </button>
        <button type="button" className="el-btn el-btn-outline el-share-trigger" onClick={handleShareClick}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="18" cy="5" r="3" />
            <circle cx="6" cy="12" r="3" />
            <circle cx="18" cy="19" r="3" />
            <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
            <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
          </svg>
          <span>Share Firmware</span>
        </button>
      </div>

      {/* Share Modal (Center on PC, Bottom Sheet on Mobile) */}
      <div
        className={`el-overlay el-share-overlay ${shareOpen ? 'is-open open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="elShareModalTitle"
        aria-hidden={!shareOpen}
        onClick={(e) => {
          if (e.target === e.currentTarget) setShareOpen(false);
        }}
      >
        <div className="el-modal el-share-sheet" style={{ maxWidth: 440 }}>
          <span className="el-share-handle" aria-hidden="true" />
          <div className="el-share-modal-head">
            <div className="el-share-head-left">
              <div className="el-share-head-icon" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="18" cy="5" r="3" />
                  <circle cx="6" cy="12" r="3" />
                  <circle cx="18" cy="19" r="3" />
                  <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                  <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                </svg>
              </div>
              <div>
                <h2 id="elShareModalTitle" style={{ margin: 0, fontSize: 19 }}>Share Firmware</h2>
                <p style={{ margin: '2px 0 0', fontSize: '12.5px', color: 'var(--el-muted)' }}>
                  Send file name &amp; direct link across PC or mobile
                </p>
              </div>
            </div>
            <button type="button" className="el-close-btn" onClick={() => setShareOpen(false)} aria-label="Close share dialog">
              &times;
            </button>
          </div>

          <div className="el-share-preview">
            <div className="el-share-preview-badge" aria-hidden="true">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
              </svg>
            </div>
            <div className="el-share-preview-info">
              <span className="el-share-preview-title" title={shareTitle}>{shareTitle}</span>
              <span className="el-share-preview-file" title={item.fileName}>{item.fileName}</span>
            </div>
          </div>

          <div className="el-share-apps">
            <a href={`https://wa.me/?text=${encBody}`} target="_blank" rel="noopener noreferrer" className="el-share-app-btn">
              <span className="el-share-app-ico is-wa" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" /></svg>
              </span>
              <span>WhatsApp</span>
            </a>
            <a href={`https://t.me/share/url?url=${encUrl}&text=${encText}`} target="_blank" rel="noopener noreferrer" className="el-share-app-btn">
              <span className="el-share-app-ico is-tg" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" /></svg>
              </span>
              <span>Telegram</span>
            </a>
            <a href={`https://twitter.com/intent/tweet?text=${encText}&url=${encUrl}`} target="_blank" rel="noopener noreferrer" className="el-share-app-btn">
              <span className="el-share-app-ico is-x" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg>
              </span>
              <span>X / Post</span>
            </a>
            <a href={`mailto:?subject=${encodeURIComponent(shareTitle)}&body=${encBody}`} className="el-share-app-btn">
              <span className="el-share-app-ico is-mail" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" /></svg>
              </span>
              <span>Email</span>
            </a>
          </div>

          <div className="el-share-actions">
            <button type="button" className="el-share-action-btn is-primary" onClick={handleCopy}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></svg>
              <span>{copied ? 'Copied to Clipboard!' : 'Copy Link & File Name'}</span>
            </button>
            {canNativeShare && (
              <button
                type="button"
                className="el-share-action-btn is-outline"
                onClick={() => navigator.share({ title: shareTitle, text: `${shareTitle} — ${item.fileName}`, url: shareUrl }).catch(() => {})}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><line x1="8.59" y1="13.51" x2="15.42" y2="17.49" /><line x1="15.41" y1="6.51" x2="8.59" y2="10.49" /></svg>
                <span>More Device Apps</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
