const mongoose = require("mongoose");
const Task = require("../models/taskModel");

const ALLOWED_STATUSES = ["Pending", "In Progress", "Completed"];
const ALLOWED_PRIORITIES = ["Low", "Medium", "High"];

function isValidDate(value) {
  return !Number.isNaN(new Date(value).getTime());
}

function validateTaskInput(body, isUpdate = false) {
  const errors = [];

  if (!isUpdate && (typeof body.title !== "string" || !body.title.trim())) {
    errors.push("Title is required and must be a non-empty string");
  }

  if (body.title !== undefined) {
    if (typeof body.title !== "string" || body.title.trim().length < 2) {
      errors.push("Title must contain at least 2 characters");
    }
    if (typeof body.title === "string" && body.title.trim().length > 120) {
      errors.push("Title cannot exceed 120 characters");
    }
  }

  if (body.description !== undefined &&
      (typeof body.description !== "string" || body.description.length > 1000)) {
    errors.push("Description must be text and cannot exceed 1000 characters");
  }

  if (body.status !== undefined && !ALLOWED_STATUSES.includes(body.status)) {
    errors.push(`Status must be one of: ${ALLOWED_STATUSES.join(", ")}`);
  }

  if (body.priority !== undefined && !ALLOWED_PRIORITIES.includes(body.priority)) {
    errors.push(`Priority must be one of: ${ALLOWED_PRIORITIES.join(", ")}`);
  }

  if (body.dueDate !== undefined && body.dueDate !== null &&
      body.dueDate !== "" && !isValidDate(body.dueDate)) {
    errors.push("dueDate must be a valid date");
  }

  if (isUpdate) {
    const allowed = ["title", "description", "status", "priority", "dueDate"];
    const supplied = Object.keys(body);
    if (supplied.length === 0) errors.push("Provide at least one field to update");
    const invalid = supplied.filter((key) => !allowed.includes(key));
    if (invalid.length) errors.push(`Unsupported field(s): ${invalid.join(", ")}`);
  }

  return errors;
}

function validateId(req, res, next) {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid task ID"
    });
  }
  next();
}

// POST /api/tasks
exports.createTask = async (req, res, next) => {
  try {
    const errors = validateTaskInput(req.body);
    if (errors.length) {
      return res.status(400).json({ success: false, message: "Validation failed", errors });
    }

    const task = await Task.create({
      title: req.body.title.trim(),
      description: req.body.description,
      status: req.body.status,
      priority: req.body.priority,
      dueDate: req.body.dueDate || null
    });

    return res.status(201).json({
      success: true,
      message: "Task created successfully",
      data: task
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/tasks
exports.getTasks = async (req, res, next) => {
  try {
    const { status, priority, search, sort = "latest" } = req.query;
    const filter = {};

    if (status) {
      if (!ALLOWED_STATUSES.includes(status)) {
        return res.status(400).json({
          success: false,
          message: `Invalid status. Use: ${ALLOWED_STATUSES.join(", ")}`
        });
      }
      filter.status = status;
    }

    if (priority) {
      if (!ALLOWED_PRIORITIES.includes(priority)) {
        return res.status(400).json({
          success: false,
          message: `Invalid priority. Use: ${ALLOWED_PRIORITIES.join(", ")}`
        });
      }
      filter.priority = priority;
    }

    if (search && search.trim()) {
      filter.title = { $regex: search.trim(), $options: "i" };
    }

    const sortOptions = {
      latest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      dueDate: { dueDate: 1, createdAt: -1 }
    };

    if (!sortOptions[sort]) {
      return res.status(400).json({
        success: false,
        message: "Invalid sort. Use latest, oldest or dueDate"
      });
    }

    const tasks = await Task.find(filter).sort(sortOptions[sort]);

    return res.status(200).json({
      success: true,
      count: tasks.length,
      data: tasks
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/tasks/stats
exports.getTaskStats = async (req, res, next) => {
  try {
    const [total, pending, inProgress, completed] = await Promise.all([
      Task.countDocuments(),
      Task.countDocuments({ status: "Pending" }),
      Task.countDocuments({ status: "In Progress" }),
      Task.countDocuments({ status: "Completed" })
    ]);

    return res.status(200).json({
      success: true,
      data: { total, pending, inProgress, completed }
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/tasks/:id
exports.getTaskById = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, message: "Task not found" });
    }
    return res.status(200).json({ success: true, data: task });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/tasks/:id
exports.updateTask = async (req, res, next) => {
  try {
    const errors = validateTaskInput(req.body, true);
    if (errors.length) {
      return res.status(400).json({ success: false, message: "Validation failed", errors });
    }

    const updates = { ...req.body };
    if (typeof updates.title === "string") updates.title = updates.title.trim();
    if (updates.dueDate === "") updates.dueDate = null;

    const task = await Task.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true
    });

    if (!task) {
      return res.status(404).json({ success: false, message: "Task not found" });
    }

    return res.status(200).json({
      success: true,
      message: "Task updated successfully",
      data: task
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/tasks/:id
exports.deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, message: "Task not found" });
    }
    return res.status(200).json({
      success: true,
      message: "Task deleted successfully",
      data: task
    });
  } catch (error) {
    next(error);
  }
};

exports.validateId = validateId;