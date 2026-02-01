import React, { useContext } from "react";
import { AuthContext } from "../../context/AuthContext.jsx";
import { addPanierItem } from "../../services/api.js";
import { useNavigate } from "react-router-dom";

const oils = [
  {
    id: 101,
    nom: "Huile moteur 5W30",
    description: "Huile synthétique 5W30 pour moteur essence et diesel.",
    prix: 65.9,
    badge: "Livré dès demain",
    image: "huile1.jpg",
  },
  {
    id: 102,
    nom: "Huile moteur 10W40",
    description: "Huile semi-synthétique 10W40, usage quotidien.",
    prix: 49.9,
    badge: "Livré dès demain",
    image: "huile2.jpg",
  },
  {
    id: 103,
    nom: "Huile moteur 0W20 pour Fiat Hybrid",
    description: "Huile moteur 0W20 adaptée aux moteurs hybrides Fiat 500.",
    prix: 69.9,
    badge: "Livré dès demain",
    image: "huile3.jpg",
  },
];

export default function HuileMoteur() {
  const { token, user } = useContext(AuthContext);
  const navigate = useNavigate();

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
        alert("Veuillez-vous vous connecter pour ajouter des articles au panier");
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
  }

  return (
    <div className="oils-page">
      <h1>Huiles moteur disponibles</h1>
      <div className="oils-list">
        {oils.map((oil) => (
          <div key={oil.id} className="oil-card">
            <div className="oil-left">
              <img src={`/img/${oil.image}`} alt={oil.nom} className="oil-img" />
            </div>
            <div className="oil-body">
              <h2>{oil.nom}</h2>
              <div className="oil-safe">⚠️ Sécurité du produit</div>
              <p className="oil-desc">
                <strong>À savoir : </strong>
                {oil.description}
              </p>
              <button className="oil-link">Voir plus</button>
            </div>
            <div className="oil-right">
              <div className="oil-price">{oil.prix.toFixed(2)} DT</div>
              <div className="oil-badge">{oil.badge}</div>
              <button className="oil-add" onClick={() => handleAdd(oil)}>
                🛒 Ajouter
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
