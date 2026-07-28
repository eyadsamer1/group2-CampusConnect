const express = require("express");
const router = express.Router();
const {
  getAllCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
} = require("../Controllers/Coursescontroller");
const { requireAuth } = require("../middleware/auth");

// Public: anyone can browse the catalog
router.get("/", getAllCourses);
router.get("/:id", getCourseById);

// Protected: requireAuth runs first: any request without a valid
// token is stopped there and never reaches the controller function.
router.post("/", requireAuth, createCourse);
router.put("/:id", requireAuth, updateCourse);
router.delete("/:id", requireAuth, deleteCourse);

module.exports = router;
