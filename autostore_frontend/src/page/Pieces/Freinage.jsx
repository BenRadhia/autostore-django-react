import React, { useContext } from "react";
import { AuthContext } from "../../context/AuthContext.jsx";
import { addPanierItem } from "../../services/api.js";
import { useNavigate } from "react-router-dom";

const brakes = [
  {
    id: 201,
    nom: "Kit freinage AV",
    description: "Disques + plaquettes pour un freinage performant.",
    prix: 249.9,
    badge: "Livré dès demain",
    image: "frein1.jpg",
  },
  {
    id: 202,
    nom: "Plaquettes premium",
    description: "Plaquettes de frein haute longévité, montage rapide.",
    prix: 129.9,
    badge: "Livré dès demain",
    image: "frein2.jpg",
  },
];

export default function Freinage() {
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
      <h1>Freinage disponible</h1>
      <div className="oils-list">
        {brakes.map((b) => (
          <div key={b.id} className="oil-card">
            <div className="oil-left">
              <img src={`/img/${b.image}`} alt={b.nom} className="oil-img" />
            </div>
            <div className="oil-body">
              <h2>{b.nom}</h2>
              <div className="oil-safe">⚠️ Sécurité du produit</div>
              <p className="oil-desc">
                <strong>À savoir : </strong>
                {b.description}
              </p>
              <button className="oil-link">Voir plus</button>
            </div>
            <div className="oil-right">
              <div className="oil-price">{b.prix.toFixed(2)} DT</div>
              <div className="oil-badge">{b.badge}</div>
              <button className="oil-add" onClick={() => handleAdd(b)}>
                🛒 Ajouter
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
