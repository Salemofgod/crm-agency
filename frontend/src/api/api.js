// On récupère l'URL de Render depuis les variables d'environnement de Vercel
// Si on est en local (où la variable n'existe pas), on laisse vide pour utiliser le proxy de Vite
const API_BASE_URL = import.meta.env.VITE_API_URL || '';

const api = {
  get: (url) => fetch(`${API_BASE_URL}/api${url}`, {
    headers: { 'Authorization': 'Bearer ' + localStorage.getItem('crm_token') },
  }).then(async r => {
    // On lit le texte d'abord pour éviter l'erreur "Unexpected end of JSON input"
    const text = await r.text();
    const data = text ? JSON.parse(text) : {};
    
    if (!r.ok) throw { response: { data, status: r.status } };
    return { data };
  }),

  post: (url, body) => fetch(`${API_BASE_URL}/api${url}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + localStorage.getItem('crm_token'),
    },
    body: JSON.stringify(body),
  }).then(async r => {
    const text = await r.text();
    const data = text ? JSON.parse(text) : {};
    
    if (!r.ok) throw { response: { data, status: r.status } };
    return { data };
  }),

  put: (url, body) => fetch(`${API_BASE_URL}/api${url}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + localStorage.getItem('crm_token'),
    },
    body: JSON.stringify(body),
  }).then(async r => {
    const text = await r.text();
    const data = text ? JSON.parse(text) : {};
    
    if (!r.ok) throw { response: { data, status: r.status } };
    return { data };
  }),

  delete: (url) => fetch(`${API_BASE_URL}/api${url}`, {
    method: 'DELETE',
    headers: { 'Authorization': 'Bearer ' + localStorage.getItem('crm_token') },
  }).then(async r => {
    const text = await r.text();
    const data = text ? JSON.parse(text) : {};
    
    if (!r.ok) throw { response: { data, status: r.status } };
    return { data };
  }),
};

export default api;