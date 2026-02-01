import React, { useContext } from "react";
import { AuthContext } from "../../context/AuthContext.jsx";
import { addPanierItem } from "../../services/api.js";
import { useNavigate } from "react-router-dom";

const filters = [
  {
    id: 301,
    nom: "Filtre à huile premium",
    description: "Filtration haute performance pour préserver votre moteur.",
    prix: 39.9,
    badge: "Livré dès demain",
    image: "filtre1.jpg",
  },
  {
    id: 302,
    nom: "Filtre à air haute efficacité",
    description: "Débit d’air optimisé, meilleure combustion, longue durée.",
    prix: 44.9,
    badge: "Livré dès demain",
    image: "filtre2.jpg",
  },
  {
    id: 303,
    nom: "Filtre à air C27003",
    description: "Optimise le flux d’air, réduit la consommation et protège le moteur.",
    prix: 49.9,
    badge: "Livré dès demain",
    image: "filtre_air_c27003.jpg",
  },
  {
    id: 304,
    nom: "Filtre d'habitacle",
    description: "Filtration fine des pollens et particules pour un air intérieur sain.",
    prix: 34.9,
    badge: "Livré dès demain",
    image: "filtre_habitacle_500.jpg",
  },
  {
    id: 305,
    nom: "Filtre à huile LS933",
    description: "Filtre à huile longue durée, protection renforcée du moteur.",
    prix: 42.9,
    badge: "Livré dès demain",
    image: "filtre_huile_ls933.jpg",
  },
];

export default function Filtres(){
  const { token, user } = useContext(AuthContext);
  const nav = useNavigate();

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
      if (!token) {
        addToLocalCart(item);
        alert("Veuvez-vous vous connecter pour ajouter des articles au panier");
        navigate("/login");
        return;
      }
      
      await addPanierItem(item.id, 1);
      alert("Produit ajouté au panier avec succès !");
      // Optionnel : naviguer vers le panier
      // navigate("/panier");
    } catch (e) {
      console.error("Erreur lors de l'ajout au panier:", e);
      // En cas d'erreur, ajouter au panier local
      addToLocalCart(item);
      alert("Erreur lors de l'ajout au panier. Le produit a été ajouté au panier local.");
    }
  };

  return (
    <div className="oils-page">
      <h1>Filtres disponibles</h1>
      <div className="oils-list">
        {filters.map((f) => (
          <div key={f.id} className="oil-card">
            <div className="oil-left">
              <img src={`/img/${f.image}`} alt={f.nom} className="oil-img" />
            </div>
            <div className="oil-body">
              <h2>{f.nom}</h2>
              <div className="oil-safe">⚠️ Sécurité du produit</div>
              <p className="oil-desc">
                <strong>À savoir : </strong>
                {f.description}
              </p>
              <button className="oil-link">Voir plus</button>
            </div>
            <div className="oil-right">
              <div className="oil-price">{f.prix.toFixed(2)} DT</div>
              <div className="oil-badge">{f.badge}</div>
              <button className="oil-add" onClick={() => handleAdd(f)}>
                🛒 Ajouter
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
