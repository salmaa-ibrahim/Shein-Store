import React from 'react';
import '../Home/HomePage.css';
import { Link } from 'react-router-dom';

export default function AccountPage() {
  return (
    <main className="customer-account-page">
      <div className="customer-account-card">
        <div className="customer-account-icon" aria-hidden="true">♙</div>
        <p className="customer-account-eyebrow">SHEIN ACCOUNT</p>
        <h1>Your SHEIN account</h1>
        <p>Your account features are coming soon. Stay tuned for an easier way to manage your SHEIN orders.</p>
        <Link to="/" className="customer-account-back">Back to SHEIN</Link>
      </div>
    </main>
  );
}
