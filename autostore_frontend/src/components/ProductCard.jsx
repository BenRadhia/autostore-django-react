import React from "react";

export default function ProductCard({ product, onAdd }) {
  const img = product?.image ? `/img/${product.image}` : "/img/huile1.jpg";

  return (
    <div className="card product-card">
      <img src={img} alt={product.nom || product.name || "Produit"} className="product-img" />
      <div className="product-body">
        <h4 className="product-title">{product.nom || product.name}</h4>
        <p className="product-desc">{product.description?.slice(0, 100) || "Pas de description."}</p>
        <div className="product-footer">
          <strong className="product-price">{(product.prix ?? product.price ?? 0).toFixed(2)} DT</strong>
          <button className="btn-primary" onClick={() => onAdd(product)}>Ajouter</button>
        </div>
      </div>
    </div>
  );
}
