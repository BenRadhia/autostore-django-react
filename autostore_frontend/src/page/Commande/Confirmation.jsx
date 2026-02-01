import React from "react";
import { Link } from "react-router-dom";

export default function Confirmation(){
  return (
    <div className="confirm-page">
      <div className="confirm-card">
        <div className="confirm-emoji">🎉</div>
        <h1>Commande confirmée</h1>
        <p className="confirm-text">
          Merci ! Votre commande est validée. Nous préparons votre livraison et vous tiendrons informé par email/SMS.
        </p>
        <div className="confirm-actions">
          <Link to="/mon-compte/commandes" className="btn-primary">Suivre mes commandes</Link>
          <Link to="/" className="btn-ghost">Continuer mes achats</Link>
        </div>
        <div className="confirm-note">
          Besoin d’aide ? Contactez-nous au (+216) 55 428 900 ou contact@autostore.tn
        </div>
      </div>
    </div>
  );
}
