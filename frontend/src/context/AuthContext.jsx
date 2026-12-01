import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('crm_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const login = async (email, password) => {
    // 1. Utilisation de l'URL de Render (ou localhost pour le dev local)
    const baseUrl = import.meta.env.VITE_API_URL || '';
    
    try {
      const response = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      // 2. Lire le texte en premier pour éviter le crash si la réponse est vide
      const text = await response.text();
      
      if (!text) {
        throw new Error("Le serveur est en cours de démarrage. Veuillez réessayer dans 30 secondes.");
      }

      // 3. Convertir en JSON en toute sécurité
      const data = JSON.parse(text);

      if (!response.ok) {
        throw new Error(data.message || 'Login failed');
      }

      // 4. Sauvegarde de la session
      localStorage.setItem('crm_token', data.token);
      localStorage.setItem('crm_user', JSON.stringify(data.user));
      setUser(data.user);
      return data.user;

    } catch (error) {
      console.error("Erreur de login:", error);
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem('crm_token');
    localStorage.removeItem('crm_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);