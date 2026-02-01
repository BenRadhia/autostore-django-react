import React, { useContext, useMemo, useState } from "react";
import { AuthContext } from "../../context/AuthContext.jsx";
import { Link, useLocation } from "react-router-dom";

export default function Profil({ initialTab = "info" }) {
  const { user } = useContext(AuthContext);
  const location = useLocation();
  const [tab, setTab] = useState(() => {
    const hash = location.pathname.includes("/mon-compte/commandes") ? "orders" : initialTab;
    return hash;
  });

  const displayEmail = user?.email || "non renseigné";
  const displayName = user?.name || user?.username || "À compléter";
  const displayAddress = user?.address || "Non renseignée";

  const orders = useMemo(() => {
    const userKey = user?.email || user?.username || "guest";
    try { return JSON.parse(localStorage.getItem(`orders_${userKey}`)) || []; }
    catch { return []; }
  }, [user]);

  return (
    <div className="profile-page">
      <div className="profile-hero">
        <div>
          <div className="profile-hello">Bienvenue {displayName} 👋</div>
          <div className="profile-badge">Client AutoStore • depuis 2025</div>
        </div>
        <div className="profile-avatar">👤</div>
      </div>

      <div className="profile-body">
        <aside className="profile-nav">
          <button className={`profile-nav-item ${tab === "info" ? "active" : ""}`} onClick={()=>setTab("info")}>Mes coordonnées</button>
          <button className={`profile-nav-item ${tab === "orders" ? "active" : ""}`} onClick={()=>setTab("orders")}>
            Mes commandes {orders.length ? <span className="tag">{orders.length}</span> : <span className="tag">0</span>}
          </button>
          <div className="profile-nav-item muted">Mes favoris <span className="tag">Bientôt</span></div>
          <Link to="/login" className="profile-nav-item danger">Déconnexion</Link>
        </aside>

        <section className="profile-content">
          {tab === "info" && (
            <>
              <div className="profile-card">
                <div className="profile-card-header">
                  <div>
                    <h2>Informations du compte</h2>
                    <p className="profile-note">Cette section affiche et modifie vos coordonnées.</p>
                  </div>
                  <span className="tag muted">Modifier (bientôt)</span>
                </div>

                <div className="profile-grid">
                  <div>
                    <p className="profile-label">Adresse e-mail</p>
                    <p className="profile-value">{displayEmail}</p>
                  </div>
                  <div>
                    <p className="profile-label">Mot de passe</p>
                    <p className="profile-value">•••••••• (non affiché)</p>
                  </div>
                  <div>
                    <p className="profile-label">Nom / Prénom</p>
                    <p className="profile-value">{displayName}</p>
                  </div>
                  <div>
                    <p className="profile-label">Adresse</p>
                    <p className="profile-value">{displayAddress}</p>
                  </div>
                </div>
              </div>

              <div className="profile-card">
                <div className="profile-card-header">
                  <h2>Résumé rapide</h2>
                  <span className="tag muted">Tableau de bord</span>
                </div>
                <div className="profile-stats">
                  <div className="profile-stat">
                    <div className="profile-stat-value">{orders.length}</div>
                    <div className="profile-stat-label">Commandes</div>
                  </div>
                  <div className="profile-stat">
                    <div className="profile-stat-value">0</div>
                    <div className="profile-stat-label">En cours</div>
                  </div>
                  <div className="profile-stat">
                    <div className="profile-stat-value">0</div>
                    <div className="profile-stat-label">Favoris</div>
                  </div>
                </div>
                <p className="profile-note">Plus tard, cette section affichera vos commandes, leur statut, et vos produits préférés.</p>
              </div>
            </>
          )}

          {tab === "orders" && (
            <div className="profile-card">
              <div className="profile-card-header">
                <div>
                  <h2>Mes commandes</h2>
                  <p className="profile-note">Historique local (démo). Quand l'API sera connectée, les vraies commandes seront listées ici.</p>
                </div>
              </div>
              {orders.length === 0 ? (
                <div className="profile-empty">
                  Aucune commande enregistrée.
                  <Link to="/" className="btn-primary" style={{ marginTop: 10 }}>Commencer mes achats</Link>
                </div>
              ) : (
                <div className="orders-list">
                  {orders.map((o) => (
                    <div key={o.id} className="order-item">
                      <div className="order-thumb">
                        <img src={o.thumb ? `/img/${o.thumb}` : "/img/logo1.jpg"} alt="Commande" />
                      </div>
                      <div className="order-body">
                        <div className="order-row">
                          <span className="order-id">Commande #{o.id}</span>
                          <span className="order-status">En préparation</span>
                        </div>
                        <div className="order-meta">{o.productName || (o.items?.[0]?.nom ?? "Produit commandé")}</div>
                        <div className="order-meta">Paiement : {o.paiement} — {o.date}</div>
                        <div className="order-meta">Adresse : {o.adresse?.full || "Non renseignée"}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}