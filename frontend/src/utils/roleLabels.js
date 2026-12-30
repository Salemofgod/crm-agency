export const formatRoleLabel = (r) => {
  if (r === 'viewer') return 'Intern';
  if (r === 'dg') return 'General Director';
  if (r === 'general_manager') return 'General Manager';
  if (r === 'manager') return 'Department Manager';
  if (r === 'accountant') return 'Accountant';
  if (r === 'marketing') return 'Marketing';
  if (r === 'legal') return 'Legal';
  if (r === 'commercial') return 'Commercial';
  if (r === 'client') return 'Client';
  if (r === 'admin') return 'Admin';
  if (r === 'staff') return 'Staff';
  return r ? r.charAt(0).toUpperCase() + r.slice(1) : '';
};