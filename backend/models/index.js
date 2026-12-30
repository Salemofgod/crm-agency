const User       = require('./User');
const Client     = require('./Client');
const Sale       = require('./Sale');
const Task       = require('./Task');
const Screenshot = require('./Screenshot');
const Comment    = require('./Comment');
const Expense    = require('./Expense');
const Contract   = require('./Contract');

Client.belongsTo(User,   { foreignKey: 'created_by', as: 'creator' });
Client.belongsTo(User,   { foreignKey: 'owner_id',   as: 'owner'   });
Sale.belongsTo(Client,   { foreignKey: 'client_id',  as: 'client'  });
Sale.belongsTo(User,     { foreignKey: 'created_by', as: 'creator' });
Client.hasMany(Sale,     { foreignKey: 'client_id',  as: 'sales'   });
Task.belongsTo(Client,   { foreignKey: 'client_id',  as: 'client'  });
Task.belongsTo(Sale,     { foreignKey: 'sale_id',    as: 'sale'    });
Task.belongsTo(User,     { foreignKey: 'assigned_to',as: 'assignee'});
Task.belongsTo(User,     { foreignKey: 'created_by', as: 'creator' });

Task.hasMany(Screenshot, { foreignKey: 'task_id',    as: 'screenshots' });
Task.hasMany(Comment,    { foreignKey: 'task_id',    as: 'comments' });
Screenshot.belongsTo(Task, { foreignKey: 'task_id',  as: 'task' });
Comment.belongsTo(Task,    { foreignKey: 'task_id',  as: 'task' });
Comment.belongsTo(User,    { foreignKey: 'author_id', as: 'author' });

Contract.belongsTo(Client, { foreignKey: 'client_id', as: 'client' });
Contract.belongsTo(Sale,   { foreignKey: 'sale_id',   as: 'sale' });
Contract.belongsTo(User,   { foreignKey: 'uploaded_by', as: 'uploader' });
Client.hasMany(Contract,   { foreignKey: 'client_id' });
Sale.hasMany(Contract,     { foreignKey: 'sale_id' });

module.exports = { User, Client, Sale, Task, Screenshot, Comment, Expense, Contract };