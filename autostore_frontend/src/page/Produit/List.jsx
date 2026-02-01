import React, { useEffect, useState, useContext } from "react";
import ProductCard from "../../components/ProductCard.jsx";
import { fetchProduits } from "../../services/api.js";
import { AuthContext } from "../../context/AuthContext.jsx";
import { addPanierItem } from "../../services/api.js";
import { useNavigate } from "react-router-dom";

export default function ListProduits() {
  const [produits, setProduits] = useState([]);
  const [loading, setLoading] = useState(true);
  const { token, user } = useContext(AuthContext);
  const navigate = useNavigate();

  const addToLocalCart = (p) => {
    const userKey = user?.email || user?.username || "guest";
    const key = `cart_${userKey}`;
    const current = (() => {
      try { return JSON.parse(localStorage.getItem(key)) || []; } catch { return []; }
    })();
    const existing = current.find((c) => c.id === p.id);
    if (existing) {
      existing.quantite = (existing.quantite || 1) + 1;
    } else {
      current.push({ id: p.id, nom: p.nom || p.name, prix: p.prix ?? p.price ?? 0, quantite: 1, image: p.image });
    }
    localStorage.setItem(key, JSON.stringify(current));
  };

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const data = await fetchProduits();
        setProduits(Array.isArray(data) ? data : data?.results || []);
      } catch (e) {
        console.error(e);
        setProduits([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleAdd = async (p) => {
    try {
      if (token) {
        await addPanierItem({ produit_id: p.id, quantite: 1 }, token);
      } else {
        addToLocalCart(p);
      }
      alert("Produit ajouté au panier");
      navigate("/panier");
    } catch (e) {
      console.error(e);
      // fallback local si l'API échoue (token démo / backend off)
      addToLocalCart(p);
      alert("Produit ajouté au panier (mode local).");
      navigate("/panier");
    }
  };

  if (loading) return <div className="card">Chargement des produits...</div>;

  return (
    <div>
      <h2>Catalogue</h2>
      {produits.length === 0 ? (
        <div className="card">Aucun produit trouvé.</div>
      ) : (
        <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))" }}>
          {produits.map((p) => (
            <ProductCard key={p.id} product={p} onAdd={handleAdd} />
          ))}
        </div>
      )}
    </div>
  );
}
