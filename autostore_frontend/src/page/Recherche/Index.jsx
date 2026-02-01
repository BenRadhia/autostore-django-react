import React, { useContext, useMemo, useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext.jsx";
import { addPanierItem } from "../../services/api.js";

const oils = [
  { id: 101, nom: "Huile moteur 5W30", description: "Huile synthétique 5W30 pour moteur essence et diesel.", prix: 65.9, badge: "Livré dès demain", image: "huile1.jpg", category: "Huile moteur" },
  { id: 102, nom: "Huile moteur 10W40", description: "Huile semi-synthétique 10W40, usage quotidien.", prix: 49.9, badge: "Livré dès demain", image: "huile2.jpg", category: "Huile moteur" },
  { id: 103, nom: "Huile moteur 0W20 pour Fiat Hybrid", description: "Huile moteur 0W20 adaptée aux moteurs hybrides Fiat 500.", prix: 69.9, badge: "Livré dès demain", image: "huile3.jpg", category: "Huile moteur" },
];

const brakes = [
  { id: 201, nom: "Kit freinage AV", description: "Disques + plaquettes pour un freinage performant.", prix: 249.9, badge: "Livré dès demain", image: "frein1.jpg", category: "Freinage" },
  { id: 202, nom: "Plaquettes premium", description: "Plaquettes de frein haute longévité, montage rapide.", prix: 129.9, badge: "Livré dès demain", image: "frein2.jpg", category: "Freinage" },
];

const filters = [
  { id: 301, nom: "Filtre à huile premium", description: "Filtration haute performance pour préserver votre moteur.", prix: 39.9, badge: "Livré dès demain", image: "filtre1.jpg", category: "Filtres" },
  { id: 302, nom: "Filtre à air haute efficacité", description: "Débit d’air optimisé, meilleure combustion, longue durée.", prix: 44.9, badge: "Livré dès demain", image: "filtre2.jpg", category: "Filtres" },
  { id: 303, nom: "Filtre à air C27003", description: "Optimise le flux d’air, réduit la consommation et protège le moteur.", prix: 49.9, badge: "Livré dès demain", image: "filtre_air_c27003.jpg", category: "Filtres" },
  { id: 304, nom: "Filtre d'habitacle", description: "Filtration fine des pollens et particules pour un air intérieur sain.", prix: 34.9, badge: "Livré dès demain", image: "filtre_habitacle_500.jpg", category: "Filtres" },
  { id: 305, nom: "Filtre à huile LS933", description: "Filtre à huile longue durée, protection renforcée du moteur.", prix: 42.9, badge: "Livré dès demain", image: "filtre_huile_ls933.jpg", category: "Filtres" },
];

const catalogue = [...oils, ...brakes, ...filters];

export default function Recherche() {
  const location = useLocation();
  const navigate = useNavigate();
  const { token, user } = useContext(AuthContext);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const q = params.get("q") || "";
    setQuery(q);
  }, [location.search]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return catalogue.filter(
      (item) =>
        item.nom.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
    );
  }, [query]);

  const addToLocalCart = (item) => {
    const userKey = user?.email || user?.username || "guest";
    const key = `cart_${userKey}`;
    const current = (() => {
      try { return JSON.parse(localStorage.getItem(key)) || []; } catch { return []; }
    })();
    const existing = current.find((c) => c.id === item.id);
    if (existing) {
      existing.quantite = (existing.quantite || 1) + 1;
    } else {
      current.push({ id: item.id, nom: item.nom, prix: item.prix, quantite: 1, image: item.image });
    }
    localStorage.setItem(key, JSON.stringify(current));
  };

  const handleAdd = async (item) => {
    try {
      if (token) {
        await addPanierItem({ product: item.id, quantity: 1 }, token);
      } else {
        addToLocalCart(item);
      }
      alert("Produit ajouté au panier");
      navigate("/panier");
    } catch (e) {
      console.error(e);
      addToLocalCart(item);
      alert("Produit ajouté au panier (mode local).");
      navigate("/panier");
    }
  };

  return (
    <div className="oils-page">
      <h1>Recherche de pièces</h1>
      <input
        type="text"
        placeholder="Rechercher : huile, filtre, freinage..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="search-input-inline"
      />

      {!query && <p style={{ marginTop: 12 }}>Tapez un mot-clé (ex: huile, filtre, freinage...)</p>}

      {query && results.length === 0 && (
        <div className="card" style={{ marginTop: 14 }}>Aucun résultat pour “{query}”.</div>
      )}

      {results.length > 0 && (
        <div className="oils-list" style={{ marginTop: 16 }}>
          {results.map((item) => (
            <div key={item.id} className="oil-card">
              <div className="oil-left">
                <img src={`/img/${item.image}`} alt={item.nom} className="oil-img" />
              </div>
              <div className="oil-body">
                <h2>{item.nom}</h2>
                <div className="oil-safe">⚠️ Sécurité du produit</div>
                <p className="oil-desc">
                  <strong>Catégorie : </strong>{item.category}<br />
                  {item.description}
                </p>
              </div>
              <div className="oil-right">
                <div className="oil-price">{item.prix.toFixed(2)} DT</div>
                <div className="oil-badge">Livré dès demain</div>
                <button className="oil-add" onClick={() => handleAdd(item)}>🛒 Ajouter</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
