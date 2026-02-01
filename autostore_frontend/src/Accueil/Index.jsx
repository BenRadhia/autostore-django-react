import React from "react";
import { Link } from "react-router-dom";

export default function Home() {
  return (
    <div className="home">
      <section className="hero-section">
        <div className="hero-grid">
          {/* Bloc gauche - formulaire */}
          <div className="lookup-card">
            <h2 className="hero-title">Achetez vos pièces auto pas chère</h2>
            <p className="hero-subtitle">
              Identifiez votre véhicule pour trouver les pièces compatibles
            </p>

            <div className="divider" />

            <div className="lookup-tabs">
              <button className="tab tab-active">Par plaque d'immatriculation</button>
              <button className="tab tab-ghost">Par modèle</button>
            </div>

            <form className="plate-form" onSubmit={(e) => e.preventDefault()}>
              <div className="plate-row">
                <div className="plate-flag">TN</div>
                <input
                  className="plate-input"
                  placeholder="123 4567 تونس"
                  maxLength={12}
                />
                <button type="submit" className="btn-go">GO</button>
              </div>
            </form>

            <div className="divider" />

            <div className="steps">
              <div className="step-row">
                <div className="step-badge">1</div>
                <select defaultValue="" className="step-select">
                  <option value="" disabled>Marque</option>
                  <option>Renault</option>
                  <option>Peugeot</option>
                  <option>Volkswagen</option>
                </select>
              </div>
              <div className="step-row">
                <div className="step-badge">2</div>
                <select defaultValue="" className="step-select">
                  <option value="" disabled>Modèle</option>
                  <option>Clio</option>
                  <option>208</option>
                  <option>Golf</option>
                </select>
              </div>
              <div className="step-row">
                <div className="step-badge">3</div>
                <select defaultValue="" className="step-select">
                  <option value="" disabled>Véhicule</option>
                  <option>1.5 dCi</option>
                  <option>1.6 HDi</option>
                  <option>1.9 TDI</option>
                </select>
              </div>
            </div>

            <button className="btn-primary btn-full">GO</button>
            <div className="cta-secondary">Par carte grise →</div>
          </div>

          {/* Bloc droit - visuel */}
          <div className="hero-banner">
          </div>
        </div>
      </section>

      <section className="trust-section">
        <div className="trust-overlay" />
        <div className="trust-grid">
          <div className="trust-card">
            <div className="trust-ico">🔒</div>
            <h3>Paiement sécurisé</h3>
            <p>Avec 3D Secure</p>
          </div>
          <div className="trust-card">
            <div className="trust-ico">🚚</div>
            <h3>Livraison offerte</h3>
            <p>En point relais dès 49dt, à domicile dès 69dt</p>
          </div>
          <div className="trust-card">
            <div className="trust-ico">☎️</div>
            <h3>Service client</h3>
            <p>Par mail ou téléphone<br/>+216 710001700</p>
          </div>
          <div className="trust-card">
            <div className="trust-ico">💳</div>
            <h3>Programme Fidélité</h3>
            <p>Cumulez des points à chaque achat</p>
          </div>
        </div>
      </section>
    </div>
  );
}
