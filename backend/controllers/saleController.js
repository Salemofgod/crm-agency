const { Sale, Client, User } = require('../models');

const canWrite  = (req) => !['viewer', 'client', 'dg', 'accountant'].includes(req.user.role);
const canDelete = (req) => ['admin', 'general_manager'].includes(req.user.role);

const getAllSales = async (req, res) => {
  try {
    const role = req.user.role;

    if (role === 'client') {
      const sales = await Sale.findAll({
        where: { client_id: req.user.client_id },
        order: [['created_at', 'DESC']],
      });
      return res.json(sales);
    }

    const allSales = await Sale.findAll({
      include: [
        { model: Client, as: 'client',  attributes: ['id', 'name', 'company'], required: false },
        { model: User,   as: 'creator', attributes: ['id', 'name', 'team_id'], required: false },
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
    console.error("ERREUR SALES:", error);
    res.status(500).json({ message: 'Failed to fetch sales.', error: error.message });
  }
};

const getSaleById = async (req, res) => {
  try {
    const sale = await Sale.findByPk(req.params.id);
    if (!sale) return res.status(404).json({ message: 'Sale not found.' });
    res.json(sale);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch sale.', error: error.message });
  }
};

const createSale = async (req, res) => {
  try {
    if (!canWrite(req)) return res.status(403).json({ message: 'You do not have permission to create sales.' });

    const {
      title, client_id, amount, status, description, deal_date,
      current_step, deposit_amount, deposit_paid,
      project_duration, contract_deadline, contract_expiration, sale_deadline
    } = req.body;

    if (!title || !client_id)
      return res.status(400).json({ message: 'Title and client are required.' });

    const sale = await Sale.create({
      title, client_id, amount: amount || 0, status: status || 'pending', description, deal_date,
      current_step: current_step || 1,
      project_duration,
      contract_deadline,
      contract_expiration,
      sale_deadline,
      deposit_amount: deposit_amount || 0,
      deposit_paid: deposit_paid || false,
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
    const sale = await Sale.findByPk(req.params.id);
    if (!sale) return res.status(404).json({ message: 'Sale not found.' });

    if (req.body.current_step === 6 && req.user.role !== 'dg' && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only the DG or Admin can validate the closure (step 6).' });
    }

    if (req.user.role === 'dg') {
      const { current_step } = req.body;
      if (current_step === undefined) {
        return res.status(403).json({ message: 'DG can only update project step.' });
      }
      await sale.update({ current_step });
      return res.json(sale);
    }

    if (req.user.role === 'accountant') {
      const { deposit_paid, deposit_amount } = req.body;
      await sale.update({
        deposit_paid: deposit_paid !== undefined ? deposit_paid : sale.deposit_paid,
        deposit_amount: deposit_amount !== undefined ? deposit_amount : sale.deposit_amount,
      });
      return res.json(sale);
    }

    if (!canWrite(req)) return res.status(403).json({ message: 'You do not have permission to edit sales.' });

    const {
      title, client_id, amount, status, description, deal_date,
      current_step, deposit_amount, deposit_paid,
      project_duration, contract_deadline, contract_expiration, sale_deadline
    } = req.body;

    if ((status === 'contract_signed' || status === 'won') && !deposit_paid && !sale.deposit_paid) {
      return res.status(400).json({ message: "You must record the deposit payment first." });
    }

    if (status === 'won' && sale.status !== 'contract_signed' && status !== sale.status) {
       return res.status(400).json({ message: "The contract must be signed before marking as Won." });
    }

    await sale.update({
      title, client_id, amount, status, description, deal_date,
      current_step: current_step !== undefined ? current_step : sale.current_step,
      project_duration: project_duration !== undefined ? project_duration : sale.project_duration,
      contract_deadline: contract_deadline !== undefined ? contract_deadline : sale.contract_deadline,
      contract_expiration: contract_expiration !== undefined ? contract_expiration : sale.contract_expiration,
      sale_deadline: sale_deadline !== undefined ? sale_deadline : sale.sale_deadline,
      deposit_amount: deposit_amount !== undefined ? deposit_amount : sale.deposit_amount,
      deposit_paid: deposit_paid !== undefined ? deposit_paid : sale.deposit_paid,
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
    let allSales = await Sale.findAll();
    if (role === 'client') allSales = allSales.filter(s => String(s.client_id) === String(req.user.client_id));
    else if (role === 'commercial') allSales = allSales.filter(s => String(s.owner_id) === String(req.user.id));

    const grouped = {};
    allSales.forEach(s => {
      if (!grouped[s.status]) grouped[s.status] = { status: s.status, count: 0, total: 0 };
      grouped[s.status].count += 1;
      grouped[s.status].total += parseFloat(s.amount || 0);
    });

    res.json({ stats: Object.values(grouped) });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch stats.', error: error.message });
  }
};

module.exports = { getAllSales, getSaleById, createSale, updateSale, deleteSale, getSalesStats };