const { Sale, Client, User } = require('../models');

// Les clients, viewers et DG ne peuvent pas créer/modifier
const canWrite  = (req) => !['viewer', 'client', 'dg'].includes(req.user.role);
const canDelete = (req) => req.user.role === 'admin';

const getAllSales = async (req, res) => {
  try {
    const role = req.user.role;

    if (role === 'client') {
      const sales = await Sale.findAll({
        where: { client_id: req.user.client_id },
        include: [
          { model: Client, as: 'client',  attributes: ['id', 'name', 'company'] },
          { model: User,   as: 'creator', attributes: ['id', 'name'] },
        ],
        order: [['created_at', 'DESC']],
      });
      return res.json(sales);
    }

    const allSales = await Sale.findAll({
      include: [
        { model: Client, as: 'client',  attributes: ['id', 'name', 'company'] },
        { model: User,   as: 'creator', attributes: ['id', 'name', 'team_id'] },
      ],
      order: [['created_at', 'DESC']],
    });

    let result = allSales;

    if (role === 'commercial') {
      result = allSales.filter(s => String(s.owner_id) === String(req.user.id));
    } else if (role === 'manager' || role === 'viewer') {
      result = allSales.filter(s => String(s.creator?.team_id) === String(req.user.team_id));
    }

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch sales.', error: error.message });
  }
};

const getSaleById = async (req, res) => {
  try {
    const sale = await Sale.findByPk(req.params.id, {
      include: [
        { model: Client, as: 'client',  attributes: ['id', 'name', 'company', 'email'] },
        { model: User,   as: 'creator', attributes: ['id', 'name'] },
      ],
    });
    if (!sale) return res.status(404).json({ message: 'Sale not found.' });

    if (req.user.role === 'client' && String(sale.client_id) !== String(req.user.client_id)) {
      return res.status(403).json({ message: 'Access denied.' });
    }

    res.json(sale);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch sale.', error: error.message });
  }
};

const createSale = async (req, res) => {
  try {
    if (!canWrite(req)) return res.status(403).json({ message: 'You do not have permission to create sales.' });
    
    // NOUVEAU : On récupère current_step
    const { title, client_id, amount, status, description, deal_date, current_step } = req.body;
    
    if (!title || !client_id)
      return res.status(400).json({ message: 'Title and client are required.' });
    
    const clientExists = await Client.findByPk(client_id);
    if (!clientExists) return res.status(404).json({ message: 'Client not found.' });
    
    const sale = await Sale.create({
      title, client_id, amount: amount || 0, status: status || 'pending', description, deal_date,
      current_step: current_step || 1, // <-- NOUVEAU
      owner_id:   req.user.id,
      created_by: req.user.id,
    });
    res.status(201).json(sale);
  } catch (error) {
    res.status(500).json({ message: 'Failed to create sale.', error: error.message });
  }
};

const updateSale = async (req, res) => {
  try {
    if (!canWrite(req)) return res.status(403).json({ message: 'You do not have permission to edit sales.' });
    const sale = await Sale.findByPk(req.params.id);
    if (!sale) return res.status(404).json({ message: 'Sale not found.' });

    if (req.user.role === 'commercial' && String(sale.owner_id) !== String(req.user.id)) {
      return res.status(403).json({ message: 'You can only edit your own sales.' });
    }

    // NOUVEAU : On récupère current_step
    const { title, client_id, amount, status, description, deal_date, current_step } = req.body;
    
    await sale.update({ 
      title, client_id, amount, status, description, deal_date,
      current_step: current_step !== undefined ? current_step : sale.current_step // <-- NOUVEAU
    });
    res.json(sale);
  } catch (error) {
    res.status(500).json({ message: 'Failed to update sale.', error: error.message });
  }
};

const deleteSale = async (req, res) => {
  try {
    if (!canDelete(req)) return res.status(403).json({ message: 'Only admins can delete sales.' });
    const sale = await Sale.findByPk(req.params.id);
    if (!sale) return res.status(404).json({ message: 'Sale not found.' });
    await sale.destroy();
    res.json({ message: 'Sale deleted successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete sale.', error: error.message });
  }
};

const getSalesStats = async (req, res) => {
  try {
    const role = req.user.role;
    const { fn, col } = require('sequelize');

    let allSales = await Sale.findAll({
      include: [{ model: User, as: 'creator', attributes: ['id', 'team_id'] }],
      raw: false,
    });

    if (role === 'commercial') {
      allSales = allSales.filter(s => String(s.owner_id) === String(req.user.id));
    } else if (role === 'manager' || role === 'viewer') {
      allSales = allSales.filter(s => String(s.creator?.team_id) === String(req.user.team_id));
    } else if (role === 'client') {
      allSales = allSales.filter(s => String(s.client_id) === String(req.user.client_id));
    }

    const grouped = {};
    allSales.forEach(s => {
      if (!grouped[s.status]) grouped[s.status] = { status: s.status, count: 0, total: 0 };
      grouped[s.status].count += 1;
      grouped[s.status].total += parseFloat(s.amount || 0);
    });

    const totalClients = role === 'admin'
      ? await Client.count()
      : (await Client.count({ where: role === 'commercial' ? { owner_id: req.user.id } : {} }));

    res.json({ stats: Object.values(grouped), totalClients });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch stats.', error: error.message });
  }
};

module.exports = { getAllSales, getSaleById, createSale, updateSale, deleteSale, getSalesStats };