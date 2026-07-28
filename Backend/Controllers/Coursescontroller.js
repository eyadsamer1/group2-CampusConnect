const pool = require("../db");



async function getAllCourses(req, res) {
  const { search, category } = req.query;

  let query = "SELECT * FROM courses WHERE 1=1";
  const params = [];

  if (search) {
    params.push(`%${search}%`);
    query += ` AND title ILIKE $${params.length}`;
  }

  if (category && category !== "all") {
    params.push(category);
    query += ` AND category = $${params.length}`;
  }

  query += " ORDER BY id";

  try {
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not fetch courses" });
  }
}


async function getCourseById(req, res) {
  try {
    const result = await pool.query("SELECT * FROM courses WHERE id = $1", [req.params.id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Course not found" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not fetch course" });
  }
}

async function createCourse(req, res) {
  const { title, category, instructor, level, seats, description } = req.body;

  if (!title || !category || !instructor || !level) {
    return res.status(400).json({ error: "title, category, instructor, and level are required" });
  }

  try {
    const result = await pool.query(
      `INSERT INTO courses (title, category, instructor, level, seats, description)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [title, category, instructor, level, seats || 0, description || ""]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not create course" });
  }
}

async function updateCourse(req, res) {
  const { title, category, instructor, level, seats, description } = req.body;

  try {
    const result = await pool.query(
      `UPDATE courses
       SET title = $1, category = $2, instructor = $3, level = $4, seats = $5, description = $6
       WHERE id = $7
       RETURNING *`,
      [title, category, instructor, level, seats, description, req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Course not found" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not update course" });
  }
}


async function deleteCourse(req, res) {
  try {
    const result = await pool.query("DELETE FROM courses WHERE id = $1 RETURNING id", [req.params.id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Course not found" });
    }

    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not delete course" });
  }
}

module.exports = { getAllCourses, getCourseById, createCourse, updateCourse, deleteCourse };
