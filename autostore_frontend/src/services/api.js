export const API_URL = "http://127.0.0.1:8001/api"; 

async function request(path, opts = {}) {
  try {
    const res = await fetch(`${API_URL}${path}`, {
      ...opts,
      headers: {
        'Content-Type': 'application/json',
        ...(opts.headers || {})
      }
    });
    
    const data = await res.json().catch(() => ({}));
    
    if (!res.ok) {
      const error = new Error(data.error || 'Erreur inconnue du serveur');
      error.response = { status: res.status, data };
      throw error;
    }
    
    return data;
  } catch (error) {
    if (!error.response) {
      console.error('Erreur réseau ou de parsing JSON:', error);
      error.response = { status: 0, data: { error: 'Erreur de connexion au serveur' } };
    }
    throw error;
  }
}


export async function login(username, password) {
  return request("/auth/login/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password })
  });
}

export async function register(payload) {
  return request("/auth/register/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
}

export async function me(token) {
  return request("/auth/me/", {
    method: "GET",
    headers: { Authorization: `Token ${token}` }
  });
}


export async function fetchProduits() {
  return request("/produits/");
}
export async function fetchProduit(id) {
  return request(`/produits/${id}/`);
}
export async function fetchProduitsByCategorie(categorie) {
 
  return request(`/produits/?categorie=${encodeURIComponent(categorie)}`);
}


export async function fetchPanierItems(token) {
  return request("/panier-items/", { headers: { Authorization: `Token ${token}` } });
}
export async function addPanierItem(payload, token) {
  return request("/panier-items/", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Token ${token}` },
    body: JSON.stringify(payload),
  });
}
export async function updatePanierItem(id, payload, token) {
  return request(`/panier-items/${id}/`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Authorization: `Token ${token}` },
    body: JSON.stringify(payload),
  });
}
export async function deletePanierItem(id, token) {
  return request(`/panier-items/${id}/`, {
    method: "DELETE",
    headers: { Authorization: `Token ${token}` }
  });
}

export async function createOrder(payload, token) {
  return request("/commandes/", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Token ${token}` },
    body: JSON.stringify(payload),
  });
}
