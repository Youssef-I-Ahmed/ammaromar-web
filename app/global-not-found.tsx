import type { Metadata } from 'next';
import './site.css';
import './fixes.css';
import './footer.css';
import './standard.css';

export const metadata: Metadata = { title: '404 — Ammar Omar', robots: { index: false } };

export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body style={{ margin: 0 }}>
        <div className="ao-404">
          <p className="ao-404__code">404</p>
          <h1>This page doesn’t exist.</h1>
          <p className="ao-404__ar" lang="ar" dir="rtl">
            هذه الصفحة غير موجودة.
          </p>
          <a className="ao-404__link" href="/">
            Back to the home page
          </a>
        </div>
      </body>
    </html>
  );
}
