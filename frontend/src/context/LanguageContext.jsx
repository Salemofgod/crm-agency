import { createContext, useContext, useState } from 'react';

const translations = {
  en: {
    dashboard: 'Dashboard', clients: 'Clients', sales: 'Sales', tasks: 'Tasks',
    users: 'Users & Teams', welcome: 'Welcome back', totalClients: 'TOTAL CLIENTS',
    revenue: 'REVENUE (WON)', dealsWon: 'DEALS WON', openTasks: 'OPEN TASKS',
    recentDeals: 'RECENT DEALS', upcomingTasks: 'UPCOMING TASKS',
    pending: 'Pending', inProgress: 'In Progress', won: 'Won', lost: 'Lost',
    addClient: '+ Add client', addDeal: '+ New deal', addUser: '+ Add user',
    search: 'Search...', exportCSV: 'Export CSV', printPDF: 'Print PDF',
    title: 'Title', client: 'Client', amount: 'Amount', status: 'Status',
    date: 'Date', description: 'Description', depositPaid: 'Deposit has been paid',
    saveDeal: 'Save deal', newDeal: 'New deal', editDeal: 'Edit deal',
    priority: 'Priority', projectStep: 'Project Step', screenshots: 'Screenshots',
    uploadScreenshot: 'Upload Screenshot', projectProgress: 'Project Progress',
    myProjects: 'My Projects', myInvoices: 'My Invoices', companyProfile: 'Company Profile',
    logout: 'Logout', notifications: 'Notifications', noAlerts: 'No alerts',
    expenses: 'Expenses', addExpense: '+ Add expense',
  },
  fr: {
    dashboard: 'Tableau de bord', clients: 'Clients', sales: 'Ventes', tasks: 'Tâches',
    users: 'Utilisateurs & Équipes', welcome: 'Bon retour', totalClients: 'TOTAL CLIENTS',
    revenue: 'REVENUS (GAGNÉS)', dealsWon: 'AFFAIRES GAGNÉES', openTasks: 'TÂCHES OUVERTES',
    recentDeals: 'AFFAIRES RÉCENTES', upcomingTasks: 'TÂCHES À VENIR',
    pending: 'En attente', inProgress: 'En cours', won: 'Gagné', lost: 'Perdu',
    addClient: '+ Ajouter client', addDeal: '+ Nouvelle affaire', addUser: '+ Ajouter utilisateur',
    search: 'Rechercher...', exportCSV: 'Exporter CSV', printPDF: 'Imprimer PDF',
    title: 'Titre', client: 'Client', amount: 'Montant', status: 'Statut',
    date: 'Date', description: 'Description', depositPaid: 'Acompte payé',
    saveDeal: 'Enregistrer l\'affaire', newDeal: 'Nouvelle affaire', editDeal: 'Modifier l\'affaire',
    priority: 'Priorité', projectStep: 'Étape du projet', screenshots: 'Captures d\'écran',
    uploadScreenshot: 'Téléverser une capture', projectProgress: 'Avancement du projet',
    myProjects: 'Mes Projets', myInvoices: 'Mes Factures', companyProfile: 'Profil Entreprise',
    logout: 'Déconnexion', notifications: 'Notifications', noAlerts: 'Aucune alerte',
    expenses: 'Frais de dossier', addExpense: '+ Ajouter un frais',
  },
};

const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
  const [lang, setLang] = useState('en');
  const t = (key) => translations[lang][key] || key;
  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);