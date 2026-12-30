import { createContext, useContext, useState } from 'react';

const translations = {
  en: {
    dashboard: 'Dashboard', clients: 'Clients', sales: 'Sales', tasks: 'Tasks',
    users: 'Users & Teams', expenses: 'Expenses',
    myProjects: 'My Projects', myInvoices: 'My Invoices', companyProfile: 'Company Profile',
    logout: 'Logout', notifications: 'Notifications', noAlerts: 'No alerts',

    welcome: 'Welcome back', addClient: 'Add client', addDeal: 'New deal',
    addUser: 'Add user', addTask: 'New task', addExpense: 'Add expense',
    search: 'Search...', exportCSV: 'Export CSV', printPDF: 'Print PDF',
    title: 'Title', client: 'Client', amount: 'Amount', status: 'Status',
    date: 'Date', description: 'Description', notes: 'Notes', category: 'Category',
    priority: 'Priority', projectStep: 'Project Step', screenshots: 'Screenshots',
    uploadScreenshot: 'Upload Screenshot', projectProgress: 'Project Progress',
    comments: 'Comments', noComments: 'No comments yet.', send: 'Send', addComment: 'Add a comment...',
    back: 'Back', next: 'Next', edit: 'Edit', delete: 'Delete', cancel: 'Cancel', save: 'Save',
    deleteTask: 'Delete this task?', deleteDeal: 'Delete this deal?',
    deleteScreenshot: 'Delete this screenshot?', deleteExpense: 'Delete this expense?',
    depositPaid: 'Deposit has been paid', depositAmount: 'Deposit Amount (30% - Non-refundable)',
    cancelContract: 'Cancel Contract', cancelConfirm: 'Cancel this contract? This action is irreversible.',
    printContract: 'Print Contract PDF', printDeposit: 'Print Deposit Invoice (30%)',
    printFinal: 'Print Final Invoice (70%)',
    selectClient: 'Select client', selectProject: 'Select a project', selectClientFirst: 'Select a client first',
    noClient: 'No client', noTeam: 'No team', clientDetails: 'Client Details',
    period: 'Period', allTime: 'All time', thisWeek: 'This week', thisMonth: 'This month', thisQuarter: 'This quarter',
    revenueLast6Months: 'REVENUE — LAST 6 MONTHS',
    totalRevenue: 'Revenue', pipeline: 'Pipeline', winRate: 'Win rate',
    totalClients: 'TOTAL CLIENTS', revenue: 'REVENUE (WON)', dealsWon: 'DEALS WON', openTasks: 'OPEN TASKS',
    recentDeals: 'RECENT DEALS', upcomingTasks: 'UPCOMING TASKS',
    pendingClosure: 'Pending Closure Validation', validateClosure: 'Validate Closure',

    pending: 'Pending', inProgress: 'In Progress', won: 'Won', lost: 'Lost', cancelled: 'Cancelled',
    contractSigned: 'Contract Signed', toDo: 'To Do', done: 'Done', closed: 'Closed',
    active: 'Active', inactive: 'Inactive', prospect: 'Prospect',
    high: 'High', medium: 'Medium', low: 'Low',

    addExpenseForm: 'Add expense', saveExpense: 'Save expense',
    rent: 'Rent', salary: 'Salary', software: 'Software', marketing: 'Marketing', travel: 'Travel', other: 'Other',
    totalExpenses: 'total expenses',

    myProjectsTitle: 'My Projects', latestUpdates: 'Latest Updates',
    noActiveProjects: 'No active projects yet.', noRecentTasks: 'No recent tasks.',
    projectFinished: 'Project Finished', stepOf: 'Step {step} of 6',
    amountLabel: 'Amount', depositLabel: 'Deposit (30%)', paid: 'Paid', pendingLabel: 'Pending',
    printContractButton: 'Print Contract PDF', printDepositButton: 'Print Deposit Invoice (30%)',
    printFinalButton: 'Print Final Invoice (70%)',
    myInvoicesTitle: 'My Invoices', viewDownloadInvoices: 'View and download your invoices.',
    noInvoices: 'No invoices available yet.', projectTotal: 'Project total',
    printInvoice: 'Print Invoice PDF',

    companyProfileTitle: 'Company Profile', companyName: 'Company Name',
    companyStatus: 'Company Status', companyAddress: 'Company Address',
    companyEmail: 'Company Email', companyPhone: 'Company Phone',
    companyWebsite: 'Company Website', whiteLabel: 'White Label',
    saveProfile: 'Save Profile', logo: 'Logo',

    signIn: 'Sign in', emailLabel: 'Email', passwordLabel: 'Password',
    welcomeBack: 'Welcome back', signInTo: 'Sign in to CrmAgency',

    loading: 'Loading...',
    newTask: 'New task',
    editTask: 'Edit task',
    createTask: 'Create task',
    saveChanges: 'Save changes',
    taskTitlePlaceholder: 'Task title',
    optionalDescription: 'Optional description',
    projectDeal: 'Project / Deal',
    startDate: 'Start date',
    dueDate: 'Due date',
    deadline: 'Deadline',
    noTasks: 'No tasks',
    project: 'Project',
    step: 'Step',
    unknown: 'Unknown',
    errorSavingTask: 'Error saving task',
    updateTaskError: 'Failed to update task.',
    errorUploadScreenshot: 'Error uploading screenshot',
    deleteTaskConfirm: 'Delete this task?',
    deleteScreenshotConfirm: 'Delete this screenshot?',
    tasksCount: 'total tasks',
    clientReadOnlyTasks: 'You have read-only access to your project tasks.',
    viewerReadOnlyTasks: 'You have read-only access. Contact your admin to make changes.',
    dgReadOnlyTasks: 'As General Director, you have read-only global access to tasks.',

    newDeal: 'New deal',
    editDeal: 'Edit deal',
    saveDeal: 'Save deal',
    dealTitlePlaceholder: 'Website Redesign',
    dealDescriptionPlaceholder: 'Brief description...',

    individual: 'Individual',
    company: 'Company',
    clientType: 'Client Type',
    clientOwner: 'Client Owner',
    selectUser: 'Select a user...',
    rccm: 'RCCM',
    rib: 'RIB',

    stepAnalysis: 'Needs Analysis (IT)',
    stepStrategy: 'Market Study (Marketing)',
    stepProspecting: 'Prospecting (Commercial)',
    stepContract: 'Contract (Legal)',
    stepImplementation: 'Implementation (IT)',
    stepClosure: 'Closure (DG)',

    stepAnalysisDesc: 'Our team analyzes your needs and requirements.',
    stepStrategyDesc: 'We study your market and define the strategy.',
    stepProspectingDesc: 'Our commercial team starts the prospecting phase.',
    stepContractDesc: 'Contracts and legal documents are prepared and signed.',
    stepImplementationDesc: 'Our IT team implements the solution.',
    stepClosureDesc: 'The project is reviewed and officially closed by the DG.',

    stepShortAnalysis: 'Analysis',
    stepShortStrategy: 'Strategy',
    stepShortProspecting: 'Prospecting',
    stepShortContract: 'Contract',
    stepShortImplementation: 'Implementation',
    stepShortClosure: 'Closure',

    closeStep: 'Close step',
    closeStepConfirm: 'Close this step? All tasks of this step must be done.',
    closeStepError: 'Failed to close step.',
    closeStepNotReady: 'All tasks of this step must be done before closing.',
    closeStepAdminOnly: 'Only Admin or DG can close this step.',

    projectDuration: 'Project duration (days)',
    contractDeadline: 'Contract deadline',
    contractExpiration: 'Contract expiration',
    saleDeadline: 'Sale deadline',
    expired: 'Expired',
    projectAmount: 'Project amount',
    days: 'days',

    generalManager: 'General Manager',
    departmentManager: 'Department Manager',
    accountant: 'Accountant',
    isAccountingTask: 'Accounting task',
    marketing: 'Marketing',
    legal: 'Legal',
    archives: 'Archives',
    uploadContract: 'Upload contract',
    archiveFolder: 'Folder',
    archiveYear: 'Year',
    archiveNotes: 'Notes',
    archiveFile: 'File',
    contractArchived: 'Contract archived',
    noContracts: 'No contracts archived yet.',
    deleteContractConfirm: 'Delete this contract?',
  },
  fr: {
    dashboard: 'Tableau de bord', clients: 'Clients', sales: 'Ventes', tasks: 'Tâches',
    users: 'Utilisateurs & Équipes', expenses: 'Frais de dossier',
    myProjects: 'Mes Projets', myInvoices: 'Mes Factures', companyProfile: 'Profil Entreprise',
    logout: 'Déconnexion', notifications: 'Notifications', noAlerts: 'Aucune alerte',

    welcome: 'Bon retour', addClient: 'Ajouter client', addDeal: 'Nouvelle affaire',
    addUser: 'Ajouter utilisateur', addTask: 'Nouvelle tâche', addExpense: 'Ajouter un frais',
    search: 'Rechercher...', exportCSV: 'Exporter CSV', printPDF: 'Imprimer PDF',
    title: 'Titre', client: 'Client', amount: 'Montant', status: 'Statut',
    date: 'Date', description: 'Description', notes: 'Notes', category: 'Catégorie',
    priority: 'Priorité', projectStep: 'Étape du projet', screenshots: 'Captures d\'écran',
    uploadScreenshot: 'Téléverser une capture', projectProgress: 'Avancement du projet',
    comments: 'Commentaires', noComments: 'Aucun commentaire.', send: 'Envoyer', addComment: 'Ajouter un commentaire...',
    back: 'Retour', next: 'Suivant', edit: 'Modifier', delete: 'Supprimer', cancel: 'Annuler', save: 'Enregistrer',
    deleteTask: 'Supprimer cette tâche ?', deleteDeal: 'Supprimer cette affaire ?',
    deleteScreenshot: 'Supprimer cette capture ?', deleteExpense: 'Supprimer ce frais ?',
    depositPaid: 'Acompte payé', depositAmount: 'Acompte (30% - Non remboursable)',
    cancelContract: 'Annuler le contrat', cancelConfirm: 'Annuler ce contrat ? Cette action est irréversible.',
    printContract: 'Imprimer le contrat PDF', printDeposit: 'Imprimer la facture d\'acompte (30%)',
    printFinal: 'Imprimer la facture finale (70%)',
    selectClient: 'Sélectionner un client', selectProject: 'Sélectionner un projet', selectClientFirst: 'Sélectionner un client d\'abord',
    noClient: 'Aucun client', noTeam: 'Aucune équipe', clientDetails: 'Détails du client',
    period: 'Période', allTime: 'Tout le temps', thisWeek: 'Cette semaine', thisMonth: 'Ce mois', thisQuarter: 'Ce trimestre',
    revenueLast6Months: 'REVENUS — 6 DERNIERS MOIS',
    totalRevenue: 'Revenus', pipeline: 'Pipeline', winRate: 'Taux de réussite',
    totalClients: 'TOTAL CLIENTS', revenue: 'REVENUS (GAGNÉS)', dealsWon: 'AFFAIRES GAGNÉES', openTasks: 'TÂCHES OUVERTES',
    recentDeals: 'AFFAIRES RÉCENTES', upcomingTasks: 'TÂCHES À VENIR',
    pendingClosure: 'Validation de clôture en attente', validateClosure: 'Valider la clôture',

    pending: 'En attente', inProgress: 'En cours', won: 'Gagné', lost: 'Perdu', cancelled: 'Annulé',
    contractSigned: 'Contrat signé', toDo: 'À faire', done: 'Terminé', closed: 'Clôturé',
    active: 'Actif', inactive: 'Inactif', prospect: 'Prospect',
    high: 'Haute', medium: 'Moyenne', low: 'Basse',

    addExpenseForm: 'Ajouter un frais', saveExpense: 'Enregistrer le frais',
    rent: 'Loyer', salary: 'Salaire', software: 'Logiciel', marketing: 'Marketing', travel: 'Déplacement', other: 'Autre',
    totalExpenses: 'frais au total',

    myProjectsTitle: 'Mes Projets', latestUpdates: 'Dernières mises à jour',
    noActiveProjects: 'Aucun projet actif.', noRecentTasks: 'Aucune tâche récente.',
    projectFinished: 'Projet terminé', stepOf: 'Étape {step} sur 6',
    amountLabel: 'Montant', depositLabel: 'Acompte (30%)', paid: 'Payé', pendingLabel: 'En attente',
    printContractButton: 'Imprimer le contrat PDF', printDepositButton: 'Imprimer la facture d\'acompte (30%)',
    printFinalButton: 'Imprimer la facture finale (70%)',
    myInvoicesTitle: 'Mes Factures', viewDownloadInvoices: 'Voir et télécharger vos factures.',
    noInvoices: 'Aucune facture disponible.', projectTotal: 'Total du projet',
    printInvoice: 'Imprimer la facture PDF',

    companyProfileTitle: 'Profil Entreprise', companyName: 'Nom de l\'entreprise',
    companyStatus: 'Statut de l\'entreprise', companyAddress: 'Adresse',
    companyEmail: 'Email de l\'entreprise', companyPhone: 'Téléphone',
    companyWebsite: 'Site web', whiteLabel: 'Marque blanche',
    saveProfile: 'Enregistrer le profil', logo: 'Logo',

    signIn: 'Se connecter', emailLabel: 'Email', passwordLabel: 'Mot de passe',
    welcomeBack: 'Bon retour', signInTo: 'Connectez-vous à CrmAgency',

    loading: 'Chargement...',
    newTask: 'Nouvelle tâche',
    editTask: 'Modifier la tâche',
    createTask: 'Créer la tâche',
    saveChanges: 'Enregistrer les modifications',
    taskTitlePlaceholder: 'Titre de la tâche',
    optionalDescription: 'Description optionnelle',
    projectDeal: 'Projet / Affaire',
    startDate: 'Date de début',
    dueDate: 'Date d\'échéance',
    deadline: 'Date limite',
    noTasks: 'Aucune tâche',
    project: 'Projet',
    step: 'Étape',
    unknown: 'Inconnu',
    errorSavingTask: 'Erreur lors de l\'enregistrement',
    updateTaskError: 'Échec de la mise à jour de la tâche.',
    errorUploadScreenshot: 'Erreur lors du téléversement',
    deleteTaskConfirm: 'Supprimer cette tâche ?',
    deleteScreenshotConfirm: 'Supprimer cette capture ?',
    tasksCount: 'tâches au total',
    clientReadOnlyTasks: 'Accès en lecture seule à vos tâches.',
    viewerReadOnlyTasks: 'Accès en lecture seule. Contactez votre administrateur.',
    dgReadOnlyTasks: 'En tant que Directeur Général, vous avez un accès global en lecture seule.',

    newDeal: 'Nouvelle affaire',
    editDeal: 'Modifier l\'affaire',
    saveDeal: 'Enregistrer l\'affaire',
    dealTitlePlaceholder: 'Refonte du site web',
    dealDescriptionPlaceholder: 'Brève description...',

    individual: 'Individuel',
    company: 'Entreprise',
    clientType: 'Type de client',
    clientOwner: 'Responsable du client',
    selectUser: 'Sélectionner un utilisateur...',
    rccm: 'RCCM',
    rib: 'RIB',

    stepAnalysis: 'Analyse des besoins (IT)',
    stepStrategy: 'Étude de marché (Marketing)',
    stepProspecting: 'Prospection (Commercial)',
    stepContract: 'Contrat (Juridique)',
    stepImplementation: 'Mise en œuvre (IT)',
    stepClosure: 'Clôture (DG)',

    stepAnalysisDesc: 'Notre équipe analyse vos besoins et exigences.',
    stepStrategyDesc: 'Nous étudions votre marché et définissons la stratégie.',
    stepProspectingDesc: 'Notre équipe commerciale démarre la phase de prospection.',
    stepContractDesc: 'Les contrats et documents juridiques sont préparés et signés.',
    stepImplementationDesc: 'Notre équipe IT met en œuvre la solution.',
    stepClosureDesc: 'Le projet est revu et officiellement clôturé par le DG.',

    stepShortAnalysis: 'Analyse',
    stepShortStrategy: 'Stratégie',
    stepShortProspecting: 'Prospection',
    stepShortContract: 'Contrat',
    stepShortImplementation: 'Mise en œuvre',
    stepShortClosure: 'Clôture',

    closeStep: 'Clôturer l\'étape',
    closeStepConfirm: 'Clôturer cette étape ? Toutes les tâches de cette étape doivent être terminées.',
    closeStepError: 'Échec de la clôture de l\'étape.',
    closeStepNotReady: 'Toutes les tâches de cette étape doivent être terminées avant de clôturer.',
    closeStepAdminOnly: 'Seul l\'Admin ou le DG peut clôturer cette étape.',

    projectDuration: 'Durée du projet (jours)',
    contractDeadline: 'Date limite du contrat',
    contractExpiration: 'Expiration du contrat',
    saleDeadline: 'Date limite de la vente',
    expired: 'Expiré',
    projectAmount: 'Montant du projet',
    days: 'jours',

    generalManager: 'Manager Général',
    departmentManager: 'Manager de département',
    accountant: 'Comptable',
    isAccountingTask: 'Tâche comptable',
    marketing: 'Marketing',
    legal: 'Juridique',
    archives: 'Archives',
    uploadContract: 'Téléverser un contrat',
    archiveFolder: 'Dossier',
    archiveYear: 'Année',
    archiveNotes: 'Notes',
    archiveFile: 'Fichier',
    contractArchived: 'Contrat archivé',
    noContracts: 'Aucun contrat archivé.',
    deleteContractConfirm: 'Supprimer ce contrat ?',
  },
};

const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
  const [lang, setLangState] = useState(() => {
    try {
      return localStorage.getItem('lang') || 'fr';
    } catch {
      return 'fr';
    }
  });

  const setLang = (newLang) => {
    setLangState(newLang);
    try {
      localStorage.setItem('lang', newLang);
    } catch {}
  };

  const t = (key, vars = {}) => {
    let text = translations[lang]?.[key] ?? translations.en[key] ?? key;
    Object.keys(vars).forEach(k => {
      text = text.replace(`{${k}}`, vars[k]);
    });
    return text;
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);