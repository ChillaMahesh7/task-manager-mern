const mongoose = require('mongoose');
const Task = require('../models/Task');
const { validateTask } = require('../utils/validators');

const findOwnTask = (req) =>
  mongoose.isValidObjectId(req.params.id)
    ? Task.findOne({ _id: req.params.id, user: req.user._id })
    : null;

exports.getTasks = async (req, res, next) => {
  try {
    const tasks = await Task.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(tasks);
  } catch (err) {
    next(err);
  }
};

exports.getTask = async (req, res, next) => {
  try {
    const task = await findOwnTask(req);
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json(task);
  } catch (err) {
    next(err);
  }
};

exports.createTask = async (req, res, next) => {
  try {
    const errors = validateTask(req.body);
    if (errors.length) return res.status(400).json({ message: 'Validation failed', errors });

    const { title, description, status, dueDate } = req.body;
    const task = await Task.create({
      user: req.user._id,
      title,
      description,
      status,
      dueDate: dueDate || null,
    });
    res.status(201).json(task);
  } catch (err) {
    next(err);
  }
};

exports.updateTask = async (req, res, next) => {
  try {
    const errors = validateTask(req.body, true);
    if (errors.length) return res.status(400).json({ message: 'Validation failed', errors });

    const task = await findOwnTask(req);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    ['title', 'description', 'status'].forEach((f) => {
      if (req.body[f] !== undefined) task[f] = req.body[f];
    });
    if (req.body.dueDate !== undefined) task.dueDate = req.body.dueDate || null;

    await task.save();
    res.json(task);
  } catch (err) {
    next(err);
  }
};

exports.deleteTask = async (req, res, next) => {
  try {
    const task = await findOwnTask(req);
    if (!task) return res.status(404).json({ message: 'Task not found' });
    await task.deleteOne();
    res.json({ message: 'Task deleted', id: task._id });
  } catch (err) {
    next(err);
  }
};
