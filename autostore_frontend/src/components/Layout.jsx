import React, { useContext, useState } from "react";
import { Link, Outlet, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext.jsx";

export default function Layout() {
  const navigate = useNavigate();
  const { user, logout } = useContext(AuthContext);
  const [showCatMenu, setShowCatMenu] = useState(false);

  return (
    <div className="layout">
      <header className="autostore-header">
        <div className="header-bar">
          <Link to="/" className="site-logo">
            <img src="/img/logo.png" alt="AutoStore" className="logo-img" />
            <span className="logo-text">AutoStore</span>
          </Link>

          <form
            className="search-form search-form--pill"
            onSubmit={(e) => {
              e.preventDefault();
              const q = e.target.q.value.trim();
              if (q) navigate(`/recherche?q=${encodeURIComponent(q)}`);
            }}
          >
            <input name="q" placeholder="Ex : Huile, 5W30, filtre..." />
            <button type="submit" aria-label="Rechercher">
              🔍
            </button>
          </form>

          <nav className="header-actions">
            <Link to="/aide" className="action-link">
              <span className="action-ico">?</span>
              <span>Aide & contact</span>
            </Link>
            {user ? (
              <>
                <Link to="/profil" className="action-link">
                  <span className="action-ico">👤</span>
                  <span>{user.name || user.username || "Mon profil"}</span>
                </Link>
                <button className="action-link action-link-btn" onClick={logout}>
                  <span className="action-ico">↩</span>
                  <span>Déconnexion</span>
                </button>
              </>
            ) : (
              <Link to="/login" className="action-link">
                <span className="action-ico">👤</span>
                <span>Connexion</span>
              </Link>
            )}
            <Link to="/panier" className="action-link">
              <span className="action-ico">🛒</span>
              <span>Mon panier</span>
            </Link>
          </nav>
        </div>

        <div className="header-categories">
          <div className="cat-nav">
            <div
              className="cat-item cat-item--dropdown"
              onMouseEnter={() => setShowCatMenu(true)}
              onMouseLeave={() => setShowCatMenu(false)}
            >
              <button className="cat-button" onClick={() => setShowCatMenu((s) => !s)}>
                Pièces auto <span className="cat-arrow">▾</span>
              </button>
              {showCatMenu && (
                <div
                  className="cat-menu"
                  onMouseEnter={() => setShowCatMenu(true)}
                  onMouseLeave={() => setShowCatMenu(true)}
                >
                  <Link to="/pieces/filtres" className="cat-menu-item">Filtres</Link>
                  <Link to="/pieces/freinage" className="cat-menu-item">Freinage</Link>
                  <Link to="/pieces" className="cat-menu-item">Batteries</Link>
                  <Link to="/pieces" className="cat-menu-item">Suspension</Link>
                  <Link to="/pieces/huiles" className="cat-menu-item">Pièces moteur</Link>
                  <Link to="/pieces" className="cat-menu-item">Éclairage</Link>
                </div>
              )}
            </div>
            <Link to="/pieces/huiles" className="cat-item">
              Huile moteur
            </Link>
            <Link to="/pieces/freinage" className="cat-item">
              Pneus
            </Link>
            <Link to="/pieces/accessoires" className="cat-item">
              Accessoires & entretien
            </Link>
            <Link to="/pieces/outillage" className="cat-item">
              Outillage
            </Link>
            <Link to="/pieces/occasion" className="cat-item">
              Pièces d'occasion
            </Link>
          </div>
        </div>
      </header>

      <main className="content">
        <Outlet />
      </main>

      <footer className="autostore-footer">
        <div className="footer-inner">
          <div className="footer-col">
            <h4>AutoStore</h4>
            <p>© {new Date().getFullYear()} AutoStore — Pièces auto en ligne</p>
          </div>
          <div className="footer-col">
            <h5>Contact</h5>
            <p>Tel: (+216) 55 428 900</p>
            <p>Email: contact@autostore.tn</p>
          </div>
          <div className="footer-col">
            <h5>Informations</h5>
            <ul>
              <li><Link to="/privacy">Politique de confidentialité</Link></li>
              <li><Link to="/contact">Contact</Link></li>
            </ul>
          </div>
        </div>
      </footer>
    </div>
  );
}
