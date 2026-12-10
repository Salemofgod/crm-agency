const { Comment, User } = require('../models');

const getComments = async (req, res) => {
  try {
    const comments = await Comment.findAll({
      where: { task_id: req.params.taskId },
      include: [{ model: User, as: 'author', attributes: ['id', 'name'] }],
      order: [['created_at', 'DESC']],
    });
    res.json(comments);
  } catch (error) { res.status(500).json({ message: error.message }); }
};

const createComment = async (req, res) => {
  try {
    const { content } = req.body;
    const comment = await Comment.create({ task_id: req.params.taskId, author_id: req.user.id, content });
    res.status(201).json(comment);
  } catch (error) { res.status(500).json({ message: error.message }); }
};

module.exports = { getComments, createComment };