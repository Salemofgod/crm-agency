import { createContext, useContext, useState } from 'react';

const translations = {
  en: {
    dashboard: 'Dashboard', clients: 'Clients', sales: 'Sales', tasks: 'Tasks',
    users: 'Users & Teams', welcome: 'Welcome back',
    totalClients: 'TOTAL CLIENTS', revenue: 'REVENUE (WON)', dealsWon: 'DEALS WON', openTasks: 'OPEN TASKS',
    recentDeals: 'RECENT DEALS', upcomingTasks: 'UPCOMING TASKS',
    pending: 'Pending', inProgress: 'In Progress', won: 'Won', lost: 'Lost', cancelled: 'Cancelled',
    contractSigned: 'Contract Signed', toDo: 'To Do', done: 'Done',
    addClient: '+ Add client', addDeal: '+ New deal', addUser: '+ Add user', addTask: '+ New task', addExpense: '+ Add expense',
    search: 'Search...', exportCSV: 'Export CSV', printPDF: 'Print PDF',
    title: 'Title', client: 'Client', amount: 'Amount', status: 'Status',
    date: 'Date', description: 'Description', depositPaid: 'Deposit has been paid',
    saveDeal: 'Save deal', newDeal: 'New deal', editDeal: 'Edit deal',
    saveTask: 'Save task', newTask: 'New task', editTask: 'Edit task',
    priority: 'Priority', projectStep: 'Project Step', screenshots: 'Screenshots',
    uploadScreenshot: 'Upload Screenshot', projectProgress: 'Project Progress',
    myProjects: 'My Projects', myInvoices: 'My Invoices', companyProfile: 'Company Profile',
    logout: 'Logout', notifications: 'Notifications', noAlerts: 'No alerts',
    expenses: 'Expenses',
    comments: 'Comments', noComments: 'No comments yet.', send: 'Send', addComment: 'Add a comment...',
    back: 'Back', next: 'Next', edit: 'Edit', delete: 'Delete', cancel: 'Cancel', save: 'Save',
    deleteTask: 'Delete this task?', deleteDeal: 'Delete this deal?', deleteScreenshot: 'Delete this screenshot?',
    cancelContract: 'Cancel Contract', cancelConfirm: 'Cancel this contract? This action is irreversible.',
    depositAmount: 'Deposit Amount (30% - Non-refundable)', printContract: 'Print Contract PDF',
    printDeposit: 'Print Deposit Invoice (30%)', printFinal: 'Print Final Invoice (70%)',
    selectClient: 'Select client', selectProject: 'Select a project', selectClientFirst: 'Select a client first',
    noClient: 'No client', noTeam: 'No team', clientDetails: 'Client Details',
    period: 'Period', allTime: 'All time', thisWeek: 'This week', thisMonth: 'This month', thisQuarter: 'This quarter',
    revenueLast6Months: 'REVENUE — LAST 6 MONTHS',
    totalRevenue: 'Revenue', pipeline: 'Pipeline', winRate: 'Win rate',
    addExpenseForm: 'Add expense', category: 'Category', notes: 'Notes', saveExpense: 'Save expense',
    rent: 'Rent', salary: 'Salary', software: 'Software', marketing: 'Marketing', travel: 'Travel', other: 'Other',
    totalExpenses: 'total expenses',
  },
  fr: {
    dashboard: 'Tableau de bord', clients: 'Clients', sales: 'Ventes', tasks: 'Tâches',
    users: 'Utilisateurs & Équipes', welcome: 'Bon retour',
    totalClients: 'TOTAL CLIENTS', revenue: 'REVENUS (GAGNÉS)', dealsWon: 'AFFAIRES GAGNÉES', openTasks: 'TÂCHES OUVERTES',
    recentDeals: 'AFFAIRES RÉCENTES', upcomingTasks: 'TÂCHES À VENIR',
    pending: 'En attente', inProgress: 'En cours', won: 'Gagné', lost: 'Perdu', cancelled: 'Annulé',
    contractSigned: 'Contrat signé', toDo: 'À faire', done: 'Terminé',
    addClient: '+ Ajouter client', addDeal: '+ Nouvelle affaire', addUser: '+ Ajouter utilisateur', addTask: '+ Nouvelle tâche', addExpense: '+ Ajouter un frais',
    search: 'Rechercher...', exportCSV: 'Exporter CSV', printPDF: 'Imprimer PDF',
    title: 'Titre', client: 'Client', amount: 'Montant', status: 'Statut',
    date: 'Date', description: 'Description', depositPaid: 'Acompte payé',
    saveDeal: 'Enregistrer l\'affaire', newDeal: 'Nouvelle affaire', editDeal: 'Modifier l\'affaire',
    saveTask: 'Enregistrer la tâche', newTask: 'Nouvelle tâche', editTask: 'Modifier la tâche',
    priority: 'Priorité', projectStep: 'Étape du projet', screenshots: 'Captures d\'écran',
    uploadScreenshot: 'Téléverser une capture', projectProgress: 'Avancement du projet',
    myProjects: 'Mes Projets', myInvoices: 'Mes Factures', companyProfile: 'Profil Entreprise',
    logout: 'Déconnexion', notifications: 'Notifications', noAlerts: 'Aucune alerte',
    expenses: 'Frais de dossier',
    comments: 'Commentaires', noComments: 'Aucun commentaire.', send: 'Envoyer', addComment: 'Ajouter un commentaire...',
    back: 'Retour', next: 'Suivant', edit: 'Modifier', delete: 'Supprimer', cancel: 'Annuler', save: 'Enregistrer',
    deleteTask: 'Supprimer cette tâche ?', deleteDeal: 'Supprimer cette affaire ?', deleteScreenshot: 'Supprimer cette capture ?',
    cancelContract: 'Annuler le contrat', cancelConfirm: 'Annuler ce contrat ? Cette action est irréversible.',
    depositAmount: 'Acompte (30% - Non remboursable)', printContract: 'Imprimer le contrat PDF',
    printDeposit: 'Imprimer la facture d\'acompte (30%)', printFinal: 'Imprimer la facture finale (70%)',
    selectClient: 'Sélectionner un client', selectProject: 'Sélectionner un projet', selectClientFirst: 'Sélectionner un client d\'abord',
    noClient: 'Aucun client', noTeam: 'Aucune équipe', clientDetails: 'Détails du client',
    period: 'Période', allTime: 'Tout le temps', thisWeek: 'Cette semaine', thisMonth: 'Ce mois', thisQuarter: 'Ce trimestre',
    revenueLast6Months: 'REVENUS — 6 DERNIERS MOIS',
    totalRevenue: 'Revenus', pipeline: 'Pipeline', winRate: 'Taux de réussite',
    addExpenseForm: 'Ajouter un frais', category: 'Catégorie', notes: 'Notes', saveExpense: 'Enregistrer le frais',
    rent: 'Loyer', salary: 'Salaire', software: 'Logiciel', marketing: 'Marketing', travel: 'Déplacement', other: 'Autre',
    totalExpenses: 'frais au total',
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