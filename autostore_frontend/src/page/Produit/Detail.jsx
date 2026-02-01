import React, { useEffect, useState, useContext } from "react";
import { fetchProduit, addPanierItem } from "../../services/api.js";
import { AuthContext } from "../../context/AuthContext.jsx";
import { useParams, useNavigate } from "react-router-dom";

export default function ProduitDetail(){
  const { id } = useParams();
  const [produit, setProduit] = useState(null);
  const [loading, setLoading] = useState(true);
  const { token } = useContext(AuthContext);
  const nav = useNavigate();

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const data = await fetchProduit(id);
        setProduit(data);
      } catch(e){
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    if (id) load();
  }, [id]);

  const handleAdd = async () => {
    if (!token) {
      alert("Connectez-vous pour ajouter au panier.");
      nav("/login");
      return;
    }
    try {
      await addPanierItem({ produit_id: produit.id, quantite: 1 }, token);
      alert("Ajouté au panier");
      nav("/panier");
    } catch (e) {
      console.error(e);
      alert("Erreur ajout panier");
    }
  };

  if (loading) return <div className="card">Chargement...</div>;
  if (!produit) return <div className="card">Produit introuvable.</div>;

  const img = produit.image ? `/img/${produit.image}` : "/img/huile1.jpg";

  return (
    <div className="card produit-detail">
      <div>
        <img src={img} alt={produit.nom} style={{width:"100%", borderRadius:8}} />
      </div>
      <div>
        <h2>{produit.nom}</h2>
        <p>{produit.description}</p>
        <p><strong>Prix :</strong> {(produit.prix ?? 0).toFixed(2)} DT</p>
        <div style={{display:"flex", gap:10, marginTop:12}}>
          <button className="btn-primary" onClick={handleAdd}>Ajouter au panier</button>
          <button className="btn" onClick={() => window.print()}>Imprimer</button>
        </div>
      </div>
    </div>
  );
}