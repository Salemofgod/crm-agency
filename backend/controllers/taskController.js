const { Task, Client, Sale, User } = require('../models');

const canWrite = (req) => !['viewer', 'client'].includes(req.user.role);

const canWriteTask = (req, task) => {
  if (req.user.role === 'viewer' || req.user.role === 'client') return false;

  if (req.body.status === 'closed') {
    return req.user.role === 'dg' && task.status !== 'closed';
  }

  if (req.user.role === 'dg') return false;

  return true;
};

const getAllTasks = async (req, res) => {
  try {
    const role = req.user.role;

    if (role === 'client') {
      const tasks = await Task.findAll({
        where: { client_id: req.user.client_id },
        order: [['created_at', 'DESC']],
      });
      return res.json(tasks);
    }

    if (role === 'marketing') {
      return res.json([]);
    }

    const allTasks = await Task.findAll({
      include: [
        { model: Client, as: 'client',   attributes: ['id', 'name'], required: false },
        { model: Sale,   as: 'sale',     attributes: ['id', 'title'], required: false },
        { model: User,   as: 'assignee', attributes: ['id', 'name', 'team_id'], required: false },
        { model: User,   as: 'creator',  attributes: ['id', 'name'], required: false },
      ],
      order: [['created_at', 'DESC']],
    });

    let result = allTasks;

    if (role === 'commercial') {
      result = allTasks.filter(t => String(t.assigned_to) === String(req.user.id));
    } else if (role === 'manager' || role === 'viewer') {
      result = allTasks.filter(t => String(t.assignee?.team_id) === String(req.user.team_id));
    } else if (role === 'accountant') {
      result = allTasks.filter(t => t.is_accounting === true);
    }

    res.json(result);
  } catch (error) {
    console.error("ERREUR TASKS:", error);
    res.status(500).json({ message: 'Failed to fetch tasks.', error: error.message });
  }
};

const getTaskById = async (req, res) => {
  try {
    const task = await Task.findByPk(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found.' });
    res.json(task);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch task.', error: error.message });
  }
};

const createTask = async (req, res) => {
  try {
    if (!canWrite(req)) {
      return res.status(403).json({ message: 'You do not have permission to create tasks.' });
    }
    const { title, description, status, priority, start_date, due_date, deadline, project_step, client_id, sale_id, assigned_to, is_accounting } = req.body;

    if (!title) return res.status(400).json({ message: 'Task title is required.' });

    const task = await Task.create({
      title,
      description,
      status: status || 'todo',
      priority: priority || 'medium',
      start_date,
      due_date,
      deadline,
      project_step: project_step || 1,
      is_accounting: is_accounting || false,
      client_id: client_id || null,
      sale_id: sale_id || null,
      assigned_to: assigned_to || req.user.id,
      created_by: req.user.id,
    });
    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ message: 'Failed to create task.', error: error.message });
  }
};

const updateTask = async (req, res) => {
  try {
    if (!canWrite(req)) {
      return res.status(403).json({ message: 'You do not have permission to edit tasks.' });
    }
    const task = await Task.findByPk(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found.' });

    if (!canWriteTask(req, task)) {
      return res.status(403).json({ message: 'You do not have permission to edit this task.' });
    }

    const { title, description, status, priority, start_date, due_date, deadline, project_step, client_id, sale_id, assigned_to, is_accounting } = req.body;

    const updateData = {};
    if (title !== undefined) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (status !== undefined) updateData.status = status;
    if (priority !== undefined) updateData.priority = priority;
    if (start_date !== undefined) updateData.start_date = start_date || null;
    if (due_date !== undefined) updateData.due_date = due_date || null;
    if (deadline !== undefined) updateData.deadline = deadline || null;
    if (project_step !== undefined) updateData.project_step = project_step;
    if (is_accounting !== undefined) updateData.is_accounting = is_accounting;
    if (client_id !== undefined) updateData.client_id = client_id || null;
    if (sale_id !== undefined) updateData.sale_id = sale_id || null;
    if (assigned_to !== undefined) updateData.assigned_to = assigned_to;

    await task.update(updateData);
    res.json(task);
  } catch (error) {
    res.status(500).json({ message: 'Failed to update task.', error: error.message });
  }
};

const deleteTask = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only admins can delete tasks.' });
    }
    const task = await Task.findByPk(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found.' });
    await task.destroy();
    res.json({ message: 'Task deleted successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete task.', error: error.message });
  }
};

module.exports = { getAllTasks, getTaskById, createTask, updateTask, deleteTask };