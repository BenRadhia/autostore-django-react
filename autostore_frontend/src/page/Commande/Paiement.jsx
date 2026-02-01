import React, { useContext, useState } from "react";
import { CommandeContext } from "../../context/CommandeContext.jsx";
import { createOrder } from "../../services/api.js";
import { AuthContext } from "../../context/AuthContext.jsx";
import { useNavigate } from "react-router-dom";

export default function Paiement(){
  const { adresse } = useContext(CommandeContext);
  const { token, user } = useContext(AuthContext);
  const nav = useNavigate();
  const [method, setMethod] = useState("card");
  const [loading, setLoading] = useState(false);

  const methods = [
    { id: "card", title: "Carte Bancaire", desc: "Visa, Mastercard, CB", image: "/img/carte.webp" },
    { id: "cash", title: "Paiement en espèces", desc: "Payez lors de la livraison", image: "/img/espace.jpg" },
  ];

  const confirm = async () => {
    if (!token) {
      alert("Connectez-vous pour confirmer votre commande.");
      nav("/login");
      return;
    }
    setLoading(true);
    try {
      const orderPayload = { adresse, paiement: method };
      try {
        await createOrder(orderPayload, token);
      } catch (e) {
        console.error(e);
      }
      // stocker en local pour l'affichage des commandes (démo)
      const userKey = user?.email || user?.username || "guest";
      const key = `orders_${userKey}`;
      const cartKey = `cart_${userKey}`;
      const cartItems = (() => {
        try { return JSON.parse(localStorage.getItem(cartKey)) || []; } catch { return []; }
      })();
      const current = (() => {
        try { return JSON.parse(localStorage.getItem(key)) || []; } catch { return []; }
      })();
      const now = new Date();
      current.unshift({
        id: Date.now(),
        paiement: method === "card" ? "Carte bancaire" : "Espèces",
        adresse,
        date: now.toLocaleString(),
        items: cartItems,
        thumb: cartItems?.[0]?.image || null,
        productName: cartItems?.[0]?.nom || cartItems?.[0]?.name || "Produit",
      });
      localStorage.setItem(key, JSON.stringify(current));
      nav("/commande/confirmation");
    } catch(e){
      console.error(e);
      // Fallback: on affiche quand même la page de confirmation pour la démo
      nav("/commande/confirmation");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="payment-page">
      <button className="payment-back" onClick={() => nav(-1)}>← Retour à l'adresse</button>

      <div className="payment-header">
        <h1>Choisissez un mode de paiement</h1>
        <p>Sélectionnez l'option qui vous convient pour finaliser la commande.</p>
      </div>

      <div className="payment-grid">
        {methods.map((m) => (
          <label
            key={m.id}
            className={`payment-option ${method === m.id ? "active" : ""}`}
            onClick={() => setMethod(m.id)}
          >
            <div className="payment-radio">
              <input
                type="radio"
                name="payment"
                checked={method === m.id}
                onChange={() => setMethod(m.id)}
              />
            </div>
            <div className="payment-thumb">
              <img src={m.image} alt={m.title} />
            </div>
            <div className="payment-body">
              <div className="payment-title">{m.title}</div>
              <div className="payment-desc">{m.desc}</div>
            </div>
          </label>
        ))}
      </div>

      <div className="payment-footer">
        <div className="payment-note">Adresse : {adresse?.full || "Non renseignée"}</div>
        <button className="btn-primary payment-confirm" onClick={confirm} disabled={loading}>
          {loading ? "Validation..." : "Confirmer la commande"}
        </button>
      </div>
    </div>
  );
}