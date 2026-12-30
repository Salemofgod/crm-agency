const { Contract, Client, Sale, User } = require('../models');

const canManage = (req) => ['admin', 'legal'].includes(req.user.role);

const getAllContracts = async (req, res) => {
  try {
    const contracts = await Contract.findAll({
      include: [
        { model: Client, as: 'client', attributes: ['id', 'name'], required: false },
        { model: Sale,   as: 'sale',   attributes: ['id', 'title'], required: false },
        { model: User,   as: 'uploader', attributes: ['id', 'name'], required: false },
      ],
      order: [['year', 'DESC'], ['created_at', 'DESC']],
    });
    res.json(contracts);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch contracts.', error: error.message });
  }
};

const createContract = async (req, res) => {
  try {
    if (!canManage(req)) return res.status(403).json({ message: 'Only admin or legal can upload contracts.' });
    const { sale_id, client_id, year, folder, file_name, file_url, notes } = req.body;
    if (!file_url || !file_name) return res.status(400).json({ message: 'File is required.' });

    const contract = await Contract.create({
      sale_id: sale_id || null,
      client_id: client_id || null,
      year: year || new Date().getFullYear(),
      folder: folder || null,
      file_name,
      file_url,
      notes: notes || null,
      uploaded_by: req.user.id,
    });
    res.status(201).json(contract);
  } catch (error) {
    res.status(500).json({ message: 'Failed to create contract.', error: error.message });
  }
};

const deleteContract = async (req, res) => {
  try {
    if (!canManage(req)) return res.status(403).json({ message: 'Only admin or legal can delete contracts.' });
    const contract = await Contract.findByPk(req.params.id);
    if (!contract) return res.status(404).json({ message: 'Contract not found.' });
    await contract.destroy();
    res.json({ message: 'Contract deleted.' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete contract.', error: error.message });
  }
};

module.exports = { getAllContracts, createContract, deleteContract };