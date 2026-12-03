const { Task, Client, Sale, User } = require('../models');

const canWrite = (req) => !['viewer', 'client', 'dg'].includes(req.user.role);

const getAllTasks = async (req, res) => {
  try {
    const role = req.user.role;

    // SI C'EST UN CLIENT, ON NE LUI RENVOIE QUE LES TÂCHES DE SES PROJETS
    if (role === 'client') {
      const tasks = await Task.findAll({
        include: [
          { model: Client, as: 'client', where: { id: req.user.client_id }, attributes: ['id', 'name'] },
          { model: Sale,   as: 'sale',   attributes: ['id', 'title'] },
          { model: User,   as: 'assignee', attributes: ['id', 'name'] },
        ],
        order: [['due_date', 'ASC']],
      });
      return res.json(tasks);
    }

    const allTasks = await Task.findAll({
      include: [
        { model: Client, as: 'client',   attributes: ['id', 'name'] },
        { model: Sale,   as: 'sale',     attributes: ['id', 'title'] },
        { model: User,   as: 'assignee', attributes: ['id', 'name', 'team_id'] },
        { model: User,   as: 'creator',  attributes: ['id', 'name'] },
      ],
      order: [['due_date', 'ASC']],
    });

    let result = allTasks;

    if (role === 'commercial') {
      result = allTasks.filter(t => String(t.assigned_to) === String(req.user.id));
    } else if (role === 'manager' || role === 'viewer') {
      result = allTasks.filter(t => String(t.assignee?.team_id) === String(req.user.team_id));
    }

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch tasks.', error: error.message });
  }
};

const getTaskById = async (req, res) => {
  try {
    const task = await Task.findByPk(req.params.id, {
      include: [
        { model: Client, as: 'client',   attributes: ['id', 'name'] },
        { model: Sale,   as: 'sale',     attributes: ['id', 'title'] },
        { model: User,   as: 'assignee', attributes: ['id', 'name'] },
        { model: User,   as: 'creator',  attributes: ['id', 'name'] },
      ],
    });
    if (!task) return res.status(404).json({ message: 'Task not found.' });

    // Un client ne peut voir qu'une tâche liée à son client_id
    if (req.user.role === 'client' && String(task.client_id) !== String(req.user.client_id)) {
      return res.status(403).json({ message: 'Access denied.' });
    }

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
    const { title, description, status, priority, start_date, due_date, deadline, client_id, sale_id, assigned_to } = req.body;
    
    if (!title) return res.status(400).json({ message: 'Task title is required.' });
    
    const task = await Task.create({
      title, 
      description, 
      status: status || 'todo', 
      priority: priority || 'medium',
      start_date,
      due_date, 
      deadline,
      client_id, 
      sale_id,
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

    if (req.user.role === 'commercial' && String(task.assigned_to) !== String(req.user.id)) {
      return res.status(403).json({ message: 'You can only edit your own tasks.' });
    }

    const { title, description, status, priority, start_date, due_date, deadline, client_id, sale_id, assigned_to } = req.body;
    
    await task.update({ 
      title, 
      description, 
      status, 
      priority, 
      start_date,
      due_date, 
      deadline,
      client_id, 
      sale_id, 
      assigned_to 
    });
    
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