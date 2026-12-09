const { Screenshot } = require('../models');

const getScreenshots = async (req, res) => {
  try {
    const screenshots = await Screenshot.findAll({
      where: { sale_id: req.params.saleId },
      order: [['created_at', 'DESC']],
    });
    res.json(screenshots);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createScreenshot = async (req, res) => {
  try {
    if (req.user.role === 'viewer' || req.user.role === 'client') {
      return res.status(403).json({ message: 'You do not have permission to add screenshots.' });
    }
    const { image_url, description } = req.body;
    if (!image_url) return res.status(400).json({ message: 'Image is required.' });
    
    const screenshot = await Screenshot.create({
      sale_id: req.params.saleId,
      image_url,
      description,
    });
    res.status(201).json(screenshot);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteScreenshot = async (req, res) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'manager') {
      return res.status(403).json({ message: 'Only admins and managers can delete screenshots.' });
    }
    const screenshot = await Screenshot.findByPk(req.params.id);
    if (!screenshot) return res.status(404).json({ message: 'Screenshot not found.' });
    await screenshot.destroy();
    res.json({ message: 'Screenshot deleted.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getScreenshots, createScreenshot, deleteScreenshot };