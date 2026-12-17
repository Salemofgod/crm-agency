import { useEffect, useState } from 'react';
import api from '../api/api';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { themes } from '../theme';

const columns = [
  { key: 'todo',        label: 'toDo',       color: '#6366f1' },
  { key: 'in_progress', label: 'inProgress', color: '#60a5fa' },
  { key: 'done',        label: 'done',       color: '#34d399' },
];

const priorityStyle = {
  high:   { background: '#3b0f0f', color: '#f87171' },
  medium: { background: '#3b2100', color: '#f59e0b' },
  low:    { background: '#064e3b', color: '#34d399' },
};

const PROJECT_STEPS = [
  { value: 1, labelKey: 'stepAnalysis',       label: 'Needs Analysis (IT)' },
  { value: 2, labelKey: 'stepStrategy',       label: 'Market Study (Marketing)' },
  { value: 3, labelKey: 'stepProspecting',    label: 'Prospecting (Commercial)' },
  { value: 4, labelKey: 'stepContract',       label: 'Contract (Legal)' },
  { value: 5, labelKey: 'stepImplementation', label: 'Implementation (IT)' },
  { value: 6, labelKey: 'stepClosure',        label: 'Closure (DG)' },
];

const Tasks = () => {
  const { user } = useAuth();
  const { dark } = useTheme();
  const { t: tr } = useLanguage();
  const t = themes[dark ? 'dark' : 'light'];

  const isViewer = user?.role === 'viewer';
  const isAdmin  = user?.role === 'admin';
  const isDg     = user?.role === 'dg';
  const isClient = user?.role === 'client';

  const [tasks,    setTasks]    = useState([]);
  const [clients,  setClients]  = useState([]);
  const [sales,    setSales]    = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId,   setEditId]   = useState(null);

  const [selectedTask, setSelectedTask] = useState(null);
  const [taskScreenshots, setTaskScreenshots] = useState([]);
  const [taskComments, setTaskComments] = useState([]);
  const [newComment, setNewComment] = useState('');

  const [form, setForm] = useState({
    title: '', description: '', status: 'todo', priority: 'medium',
    start_date: '', due_date: '', deadline: '', client_id: '', sale_id: '',
    project_step: 1
  });

  const fetchAll = async () => {
    try {
      const [taskRes, clientRes, salesRes] = await Promise.all([
        api.get('/tasks'),
        api.get('/clients'),
        api.get('/sales')
      ]);
      setTasks(taskRes.data);
      setClients(clientRes.data);
      setSales(salesRes.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchAll(); }, []);

  const resetForm = () => {
    setForm({
      title: '', description: '', status: 'todo', priority: 'medium',
      start_date: '', due_date: '', deadline: '', client_id: '', sale_id: '',
      project_step: 1
    });
    setEditId(null);
    setShowForm(false);
  };

  const cleanPayload = (data) => {
    const payload = { ...data };
    if (!payload.client_id) payload.client_id = null;
    if (!payload.sale_id) payload.sale_id = null;
    payload.start_date = payload.start_date && payload.start_date !== 'Invalid date' ? payload.start_date : null;
    payload.due_date   = payload.due_date   && payload.due_date   !== 'Invalid date' ? payload.due_date   : null;
    payload.deadline   = payload.deadline   && payload.deadline   !== 'Invalid date' ? payload.deadline   : null;
    return payload;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const saleForForm = sales.find(s => String(s.id) === String(form.sale_id));
      const currentSaleStep = saleForForm?.current_step || 1;
      const payload = cleanPayload({ ...form, project_step: currentSaleStep });

      if (editId) {
        await api.put('/tasks/' + editId, payload);
      } else {
        await api.post('/tasks', payload);
      }
      resetForm();
      fetchAll();
    } catch (err) {
      alert(err.response?.data?.message || tr('errorSavingTask'));
    }
  };

  const handleEdit = (task) => {
    const saleForTask = sales.find(s => String(s.id) === String(task.sale_id));
    const currentSaleStep = saleForTask?.current_step || 1;
    setForm({
      title: task.title,
      description: task.description || '',
      status: task.status,
      priority: task.priority,
      start_date: task.start_date || '',
      due_date: task.due_date || '',
      deadline: task.deadline || '',
      client_id: task.client_id || '',
      sale_id: task.sale_id || '',
      project_step: currentSaleStep
    });
    setEditId(task.id);
    setShowForm(true);
  };

  const moveTask = async (task, newStatus) => {
    if (isViewer || isDg || isClient) return;
    try {
      await api.put('/tasks/' + task.id, {
        ...task,
        status:      newStatus,
        client_id:   task.client_id,
        sale_id:     task.sale_id,
        assigned_to: task.assigned_to,
      });
      fetchAll();
    } catch (err) { console.error(err); }
  };

  const deleteTask = async (id) => {
    if (!isAdmin) return;
    if (!window.confirm(tr('deleteTaskConfirm') || 'Delete this task?')) return;
    try { await api.delete('/tasks/' + id); fetchAll(); setSelectedTask(null); }
    catch (err) { console.error(err); }
  };

  const availableSales = form.client_id
    ? sales.filter(s => String(s.client_id) === String(form.client_id) && s.status === 'won')
    : [];

  const openTask = async (task) => {
    setSelectedTask(task);
    try {
      const ssRes = await api.get('/screenshots/task/' + task.id);
      setTaskScreenshots(ssRes.data);
    } catch { setTaskScreenshots([]); }
    try {
      const cRes = await api.get('/comments/task/' + task.id);
      setTaskComments(cRes.data);
    } catch { setTaskComments([]); }
  };

  const handleUploadScreenshot = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = async () => {
      try {
        await api.post('/screenshots/task/' + selectedTask.id, {
          image_url: reader.result,
          description: 'Screenshot',
        });
        const ssRes = await api.get('/screenshots/task/' + selectedTask.id);
        setTaskScreenshots(ssRes.data);
      } catch (err) { alert(tr('errorUploadScreenshot')); }
    };
    reader.readAsDataURL(file);
  };

  const handleDeleteScreenshot = async (id) => {
    if (!window.confirm(tr('deleteScreenshotConfirm') || 'Delete this screenshot?')) return;
    try {
      await api.delete('/screenshots/' + id);
      const ssRes = await api.get('/screenshots/task/' + selectedTask.id);
      setTaskScreenshots(ssRes.data);
    } catch (err) { console.error(err); }
  };

  const sendComment = async () => {
    if (!newComment.trim() || !selectedTask) return;
    try {
      await api.post('/comments/task/' + selectedTask.id, { content: newComment });
      setNewComment('');
      const cRes = await api.get('/comments/task/' + selectedTask.id);
      setTaskComments(cRes.data);
    } catch (err) { console.error(err); }
  };

  const handleCloseStep = async () => {
    if (!selectedTask?.sale_id) return;
    if (!window.confirm(tr('closeStepConfirm'))) return;
    try {
      const res = await api.post('/tasks/close-step', { sale_id: selectedTask.sale_id });
      console.log('close-step response:', res.data);
      await fetchAll();
      const updated = await api.get('/tasks/' + selectedTask.id);
      setSelectedTask(updated.data);
    } catch (err) {
      console.error('close-step error:', err.response?.data || err);
      alert(err.response?.data?.message || tr('closeStepError'));
    }
  };

  if (loading) return <p style={{ color: t.textMuted, padding: '20px' }}>{tr('loading')}</p>;

  const formSale = sales.find(s => String(s.id) === String(form.sale_id));
  const formCurrentStep = formSale?.current_step || 1;
  const formStepObj = PROJECT_STEPS.find(s => s.value === formCurrentStep);

  return (
    <div style={{ display: 'flex', gap: '20px' }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
          <div>
            <h2 style={{ fontSize: '20px', fontWeight: '500', color: t.textPrimary }}>{tr('tasks')}</h2>
            <p style={{ fontSize: '13px', color: t.textMuted, marginTop: '2px' }}>{tasks.length} {tr('tasksCount') || tr('tasks').toLowerCase()}</p>
          </div>
          {!isViewer && !isDg && !isClient && (
            <button style={{ padding: '9px 18px', background: '#6366f1', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '13px', fontWeight: '500', cursor: 'pointer' }} onClick={() => { resetForm(); setShowForm(true); }}>
              {tr('addTask')}
            </button>
          )}
        </div>

        {isClient && (
          <div style={{ padding: '10px 14px', background: '#1e3a5f', border: '0.5px solid #60a5fa', borderRadius: '8px', marginBottom: '16px', fontSize: '12px', color: '#60a5fa' }}>
            {tr('clientReadOnlyTasks')}
          </div>
        )}

        {(isViewer || isDg) && (
          <div style={{ padding: '10px 14px', background: '#1e3a5f', border: '0.5px solid #60a5fa', borderRadius: '8px', marginBottom: '16px', fontSize: '12px', color: '#60a5fa' }}>
            {isViewer ? tr('viewerReadOnlyTasks') : tr('dgReadOnlyTasks')}
          </div>
        )}

        {showForm && !isViewer && !isDg && !isClient && (
          <div style={{ background: t.surface, border: '0.5px solid ' + t.border, borderRadius: '10px', padding: '20px', marginBottom: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <span style={{ fontSize: '14px', fontWeight: '500', color: t.textPrimary }}>
                {editId ? tr('editTask') : tr('newTask')}
              </span>
              <button onClick={resetForm} style={{ background: 'transparent', border: '0.5px solid ' + t.border, borderRadius: '6px', padding: '5px 12px', fontSize: '12px', color: t.textSecond, cursor: 'pointer' }}>
                {tr('cancel')}
              </button>
            </div>
            <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '11px', color: t.textMuted, textTransform: 'uppercase', letterSpacing: '.05em' }}>{tr('title')} *</label>
                <input value={form.title} onChange={e => setForm({...form, title: e.target.value})} style={{ padding: '9px 12px', background: t.inputBg, border: '0.5px solid ' + t.border, borderRadius: '8px', fontSize: '13px', color: t.textPrimary, outline: 'none' }} required placeholder={tr('taskTitlePlaceholder')} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '11px', color: t.textMuted, textTransform: 'uppercase', letterSpacing: '.05em' }}>{tr('client')}</label>
                <select value={form.client_id} onChange={e => setForm({...form, client_id: e.target.value, sale_id: ''})} style={{ padding: '9px 12px', background: t.inputBg, border: '0.5px solid ' + t.border, borderRadius: '8px', fontSize: '13px', color: t.textPrimary, outline: 'none' }}>
                  <option value="">{tr('noClient')}</option>
                  {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '11px', color: t.textMuted, textTransform: 'uppercase', letterSpacing: '.05em' }}>{tr('projectDeal')}</label>
                <select value={form.sale_id} onChange={e => setForm({...form, sale_id: e.target.value})} style={{ padding: '9px 12px', background: t.inputBg, border: '0.5px solid ' + t.border, borderRadius: '8px', fontSize: '13px', color: t.textPrimary, outline: 'none' }} disabled={!form.client_id}>
                  <option value="">{form.client_id ? tr('selectProject') : tr('selectClientFirst')}</option>
                  {availableSales.map(s => <option key={s.id} value={s.id}>{s.title}</option>)}
                </select>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '11px', color: t.textMuted, textTransform: 'uppercase', letterSpacing: '.05em' }}>{tr('priority')}</label>
                <select value={form.priority} onChange={e => setForm({...form, priority: e.target.value})} style={{ padding: '9px 12px', background: t.inputBg, border: '0.5px solid ' + t.border, borderRadius: '8px', fontSize: '13px', color: t.textPrimary, outline: 'none' }}>
                  <option value="low">{tr('low')}</option>
                  <option value="medium">{tr('medium')}</option>
                  <option value="high">{tr('high')}</option>
                </select>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '11px', color: t.textMuted, textTransform: 'uppercase', letterSpacing: '.05em' }}>{tr('projectStep')}</label>
                <input
                  value={formSale ? `${formCurrentStep} - ${tr(formStepObj?.labelKey) || ''}` : tr('selectProject')}
                  readOnly
                  style={{ padding: '9px 12px', background: t.bg, border: '0.5px solid ' + t.border, borderRadius: '8px', fontSize: '13px', color: t.textMuted, outline: 'none', cursor: 'not-allowed' }}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '11px', color: t.textMuted, textTransform: 'uppercase', letterSpacing: '.05em' }}>{tr('startDate')}</label>
                <input value={form.start_date || ''} onChange={e => setForm({...form, start_date: e.target.value})} style={{ padding: '9px 12px', background: t.inputBg, border: '0.5px solid ' + t.border, borderRadius: '8px', fontSize: '13px', color: t.textPrimary, outline: 'none' }} type="date" />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '11px', color: t.textMuted, textTransform: 'uppercase', letterSpacing: '.05em' }}>{tr('dueDate')}</label>
                <input value={form.due_date || ''} onChange={e => setForm({...form, due_date: e.target.value})} style={{ padding: '9px 12px', background: t.inputBg, border: '0.5px solid ' + t.border, borderRadius: '8px', fontSize: '13px', color: t.textPrimary, outline: 'none' }} type="date" />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '11px', color: t.textMuted, textTransform: 'uppercase', letterSpacing: '.05em' }}>{tr('deadline')}</label>
                <input value={form.deadline || ''} onChange={e => setForm({...form, deadline: e.target.value})} style={{ padding: '9px 12px', background: t.inputBg, border: '0.5px solid ' + t.border, borderRadius: '8px', fontSize: '13px', color: t.textPrimary, outline: 'none' }} type="date" />
              </div>
              <div style={{ gridColumn: '1 / -1', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '11px', color: t.textMuted, textTransform: 'uppercase', letterSpacing: '.05em' }}>{tr('description')}</label>
                <input value={form.description} onChange={e => setForm({...form, description: e.target.value})} style={{ padding: '9px 12px', background: t.inputBg, border: '0.5px solid ' + t.border, borderRadius: '8px', fontSize: '13px', color: t.textPrimary, outline: 'none' }} placeholder={tr('optionalDescription')} />
              </div>
              <div style={{ gridColumn: '1 / -1', display: 'flex', gap: '8px' }}>
                <button type="submit" style={{ padding: '9px 18px', background: '#6366f1', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '13px', fontWeight: '500', cursor: 'pointer' }}>
                  {editId ? tr('saveChanges') : tr('createTask')}
                </button>
                <button type="button" onClick={resetForm} style={{ padding: '9px 18px', background: t.surface, color: t.textSecond, border: '0.5px solid ' + t.border, borderRadius: '8px', fontSize: '13px', fontWeight: '500', cursor: 'pointer' }}>
                  {tr('cancel')}
                </button>
              </div>
            </form>
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '14px' }}>
          {columns.map(col => {
            const colTasks = tasks.filter(t2 => t2.status === col.key);
            return (
              <div key={col.key} style={{ background: t.surface, border: '0.5px solid ' + t.border, borderRadius: '10px', padding: '16px', minHeight: '400px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: col.color }} />
                    <span style={{ fontSize: '12px', fontWeight: '500', color: t.textPrimary }}>{tr(col.label)}</span>
                  </div>
                  <span style={{ fontSize: '11px', color: t.textMuted, background: t.bg, border: '0.5px solid ' + t.border, borderRadius: '20px', padding: '1px 8px' }}>{colTasks.length}</span>
                </div>

                {colTasks.map(task => {
                  const stepObj = PROJECT_STEPS.find(s => s.value === (task.project_step || 1));
                  return (
                    <div
                      key={task.id}
                      onClick={() => openTask(task)}
                      style={{ background: t.bg, border: '0.5px solid ' + (selectedTask?.id === task.id ? '#6366f1' : t.border), borderLeft: '3px solid ' + col.color, borderRadius: '8px', padding: '12px', marginBottom: '10px', cursor: 'pointer' }}
                    >
                      <div style={{ fontSize: '13px', fontWeight: '500', color: t.textPrimary, marginBottom: '4px' }}>{task.title}</div>
                      {task.description && <div style={{ fontSize: '12px', color: t.textMuted, marginBottom: '6px' }}>{task.description}</div>}

                      {task.client && <div style={{ fontSize: '12px', color: '#6366f1', marginBottom: '4px' }}>{task.client.name}</div>}
                      {task.sale && <div style={{ fontSize: '11px', color: t.textMuted, marginBottom: '8px', fontStyle: 'italic' }}>{tr('project')}: {task.sale.title}</div>}

                      <div style={{ fontSize: '10px', color: '#818cf8', marginBottom: '8px' }}>
                        {tr('step')} {task.project_step || 1} : {tr(stepObj?.labelKey) || stepObj?.label}
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: (isViewer || isDg || isClient) ? '0' : '10px' }}>
                        <span style={{ ...priorityStyle[task.priority], fontSize: '11px', padding: '2px 8px', borderRadius: '20px', fontWeight: '500' }}>{tr(task.priority)}</span>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', alignItems: 'flex-end' }}>
                          {task.start_date && <span style={{ fontSize: '10px', color: t.textMuted }}>{tr('startDate')}: {task.start_date}</span>}
                          {task.due_date && <span style={{ fontSize: '10px', color: t.textMuted }}>{tr('dueDate')}: {task.due_date}</span>}
                          {task.deadline && <span style={{ fontSize: '10px', color: '#f87171' }}>{tr('deadline')}: {task.deadline}</span>}
                        </div>
                      </div>

                      {!isViewer && !isDg && !isClient && (
                        <div style={{ display: 'flex', gap: '8px', borderTop: '0.5px solid ' + t.border, paddingTop: '8px' }}>
                          {col.key !== 'todo'        && <button onClick={(e) => { e.stopPropagation(); moveTask(task, col.key === 'in_progress' ? 'todo' : 'in_progress'); }} style={{ background: 'none', border: 'none', fontSize: '12px', color: t.textSecond, fontWeight: '500', cursor: 'pointer' }}>{tr('back')}</button>}
                          {col.key !== 'done'        && <button onClick={(e) => { e.stopPropagation(); moveTask(task, col.key === 'todo' ? 'in_progress' : 'done'); }} style={{ background: 'none', border: 'none', fontSize: '12px', color: '#818cf8', fontWeight: '500', cursor: 'pointer' }}>{tr('next')}</button>}
                          <button onClick={(e) => { e.stopPropagation(); handleEdit(task); }} style={{ background: 'none', border: 'none', fontSize: '12px', color: '#f59e0b', fontWeight: '500', cursor: 'pointer' }}>{tr('edit')}</button>
                          {isAdmin && <button onClick={(e) => { e.stopPropagation(); deleteTask(task.id); }} style={{ background: 'none', border: 'none', fontSize: '12px', color: '#f87171', fontWeight: '500', cursor: 'pointer', marginLeft: 'auto' }}>{tr('delete')}</button>}
                        </div>
                      )}
                    </div>
                  );
                })}

                {colTasks.length === 0 && (
                  <div style={{ textAlign: 'center', padding: '24px', fontSize: '12px', color: t.textMuted, border: '0.5px dashed ' + t.border, borderRadius: '8px' }}>
                    {tr('noTasks')}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {selectedTask && (
        <div style={{ width: '340px', flexShrink: 0, background: t.surface, border: '0.5px solid ' + t.border, borderRadius: '12px', padding: '20px', height: 'fit-content', position: 'sticky', top: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '14px', fontWeight: '500', color: t.textPrimary, flex: 1, marginRight: '10px' }}>{selectedTask.title}</h3>
            <button onClick={() => setSelectedTask(null)} style={{ background: 'none', border: 'none', fontSize: '18px', color: t.textMuted, cursor: 'pointer', lineHeight: 1 }}>×</button>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <div style={{ fontSize: '11px', color: t.textMuted }}>{tr('client')}</div>
            <div style={{ fontSize: '13px', color: t.textPrimary }}>{selectedTask.client?.name || '—'}</div>
          </div>

          {selectedTask.sale_id && !isViewer && !isDg && !isClient && (() => {
            const sale = sales.find(s => String(s.id) === String(selectedTask.sale_id));
            if (!sale) return null;

            const currentStep = sale.current_step || 1;
            const taskStep = selectedTask.project_step || 1;
            const isCancelledOrLost = sale.status === 'lost' || sale.status === 'cancelled';

            if (isCancelledOrLost) {
              return (
                <div style={{ borderTop: '0.5px solid ' + t.border, paddingTop: '16px', marginBottom: '16px' }}>
                  <div style={{ fontSize: '12px', color: '#f87171', fontWeight: '500' }}>
                    {sale.status === 'lost' ? tr('lost') : tr('cancelled')}
                  </div>
                </div>
              );
            }

            const stepTasks = tasks.filter(tk => String(tk.sale_id) === String(sale.id) && (tk.project_step || 1) === currentStep);
            const totalTasks = stepTasks.length;
            const remaining = stepTasks.filter(tk => tk.status !== 'done').length;
            const allDone = totalTasks === 0 || remaining === 0;
            const canCloseByRole = currentStep === 6 ? (isAdmin || isDg) : true;

            if (currentStep === 6 && allDone) {
              return (
                <div style={{ borderTop: '0.5px solid ' + t.border, paddingTop: '16px', marginBottom: '16px' }}>
                  <div style={{ fontSize: '12px', color: '#34d399', fontWeight: '500' }}>
                    {tr('projectFinished')}
                  </div>
                </div>
              );
            }

            if (taskStep !== currentStep) {
              return (
                <div style={{ borderTop: '0.5px solid ' + t.border, paddingTop: '16px', marginBottom: '16px' }}>
                  <div style={{ fontSize: '11px', color: t.textMuted, marginBottom: '8px' }}>
                    {tr('projectProgress')} : {tr('step')} {currentStep} / 6
                  </div>
                  <div style={{ fontSize: '11px', color: '#f59e0b' }}>
                    {tr('step')} {taskStep} — {tr('done')}
                  </div>
                </div>
              );
            }

            return (
              <div style={{ borderTop: '0.5px solid ' + t.border, paddingTop: '16px', marginBottom: '16px' }}>
                <div style={{ fontSize: '11px', color: t.textMuted, marginBottom: '8px' }}>
                  {tr('projectProgress')} : {tr('step')} {currentStep} / 6
                </div>
                {!allDone && (
                  <div style={{ fontSize: '11px', color: '#f59e0b', marginBottom: '8px' }}>
                    {tr('closeStepNotReady')}
                  </div>
                )}
                {allDone && !canCloseByRole && (
                  <div style={{ fontSize: '11px', color: '#f59e0b', marginBottom: '8px' }}>
                    {tr('closeStepAdminOnly')}
                  </div>
                )}
                <button
                  onClick={handleCloseStep}
                  disabled={!allDone || !canCloseByRole}
                  style={{
                    width: '100%', padding: '10px',
                    background: (!allDone || !canCloseByRole) ? '#334155' : '#34d399',
                    color: (!allDone || !canCloseByRole) ? '#94a3b8' : '#fff',
                    border: 'none', borderRadius: '8px', fontSize: '13px',
                    fontWeight: '500',
                    cursor: (!allDone || !canCloseByRole) ? 'not-allowed' : 'pointer'
                  }}
                >
                  {tr('closeStep')} {currentStep}
                </button>
              </div>
            );
          })()}

          <div style={{ borderTop: '0.5px solid ' + t.border, paddingTop: '16px', marginBottom: '16px' }}>
            <div style={{ fontSize: '11px', fontWeight: '500', color: t.textMuted, textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: '12px' }}>{tr('screenshots')}</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', marginBottom: '12px' }}>
              {taskScreenshots.map(ss => (
                <div key={ss.id} style={{ position: 'relative' }}>
                  <img src={ss.image_url} alt="Screenshot" style={{ width: '100%', height: '60px', objectFit: 'cover', borderRadius: '6px', border: '0.5px solid ' + t.border }} />
                  {isAdmin && (
                    <button onClick={() => handleDeleteScreenshot(ss.id)} style={{ position: 'absolute', top: '-6px', right: '-6px', background: '#f87171', color: '#fff', border: 'none', borderRadius: '50%', width: '18px', height: '18px', fontSize: '10px', cursor: 'pointer' }}>×</button>
                  )}
                </div>
              ))}
            </div>
            {!isViewer && !isDg && !isClient && (
              <div>
                <input type="file" accept="image/*" onChange={handleUploadScreenshot} style={{ display: 'none' }} id="task-screenshot-upload" />
                <label htmlFor="task-screenshot-upload" style={{ display: 'inline-block', padding: '6px 12px', background: t.bg, border: '0.5px solid ' + t.border, borderRadius: '6px', fontSize: '11px', color: t.textSecond, cursor: 'pointer' }}>{tr('uploadScreenshot')}</label>
              </div>
            )}
          </div>

          <div style={{ borderTop: '0.5px solid ' + t.border, paddingTop: '16px' }}>
            <div style={{ fontSize: '11px', fontWeight: '500', color: t.textMuted, textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: '12px' }}>{tr('comments')}</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '12px', maxHeight: '200px', overflowY: 'auto' }}>
              {taskComments.length === 0 && <p style={{ fontSize: '12px', color: t.textMuted }}>{tr('noComments')}</p>}
              {taskComments.map((c, i) => (
                <div key={i} style={{ background: t.bg, borderRadius: '8px', padding: '10px', border: '0.5px solid ' + t.border }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ fontSize: '11px', fontWeight: '500', color: '#818cf8' }}>{c.author?.name || tr('unknown')}</span>
                    <span style={{ fontSize: '10px', color: t.textMuted }}>{new Date(c.created_at).toLocaleDateString('en-GB')}</span>
                  </div>
                  <p style={{ fontSize: '12px', color: t.textSecond, lineHeight: '1.5' }}>{c.content}</p>
                </div>
              ))}
            </div>
            {!isDg && (
              <div style={{ display: 'flex', gap: '8px' }}>
                <input
                  value={newComment}
                  onChange={e => setNewComment(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && sendComment()}
                  placeholder={tr('addComment')}
                  style={{ flex: 1, padding: '8px 12px', background: t.inputBg, border: '0.5px solid ' + t.border, borderRadius: '8px', fontSize: '12px', color: t.textPrimary, outline: 'none' }}
                />
                <button onClick={sendComment} style={{ padding: '8px 14px', background: '#6366f1', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '12px', cursor: 'pointer' }}>{tr('send')}</button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Tasks;