const express = require("express");
const {
  createTask,
  getTasks,
  getTaskStats,
  getTaskById,
  updateTask,
  deleteTask,
  validateId
} = require("../controllers/taskController");

const router = express.Router();

// Keep /stats above /:id so it is not treated as a task ID.
router.get("/stats", getTaskStats);
router.route("/")
  .post(createTask)
  .get(getTasks);

router.route("/:id")
  .get(validateId, getTaskById)
  .patch(validateId, updateTask)
  .delete(validateId, deleteTask);

module.exports = router;