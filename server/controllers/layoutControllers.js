import { db } from "../db/db.js";

export const addshape = async (req, res) => {
  try {
    const { shape, id } = req.body;

    console.log("addshape called:", { shape, id });

    if (!shape) return res.status(400).json({ error: "shape required" });
    if (!id) return res.status(400).json({ error: "user id required" });


    const incomingArray = Array.isArray(shape) ? shape : [shape];

    const shapesJson = JSON.stringify(incomingArray);   
      
    const result = await db.query(
      `
      INSERT INTO layouts (user_id, shapes)
      VALUES ($1, $2::jsonb)
      ON CONFLICT (user_id) DO UPDATE
      SET shapes = COALESCE(layouts.shapes, '[]'::jsonb) || EXCLUDED.shapes
      RETURNING shapes;
      `,
      [id, shapesJson]
    );

    return res.json({
      msg: "Shape appended",
      layouts: { shapes: result.rows[0].shapes }
    });

  } catch (err) {
    console.error("addshape error ->", err);
    return res.status(500).json({ error: "DB error", details: err.message });
  }
};


export const updateShape = async (req, res) => {
  try {
    const { shapes, id } = req.body;
    console.log("updateShape called:", { shapes, id });

    if (!shapes) return res.status(400).json({ error: "shapes required" });
    if (!id) return res.status(400).json({ error: "user id required" });

    const shapesJson = JSON.stringify(shapes);

    const result = await db.query(
      `
      INSERT INTO layouts (user_id, shapes)
      VALUES ($1, $2::jsonb)
      ON CONFLICT (user_id)
      DO UPDATE SET shapes = EXCLUDED.shapes
      RETURNING shapes;
      `,
      [id, shapesJson]
    );

    console.log("updateShape result:", result.rows);

    return res.json({
      msg: "Shapes inserted/updated successfully",
      layouts: { shapes: result.rows[0].shapes }
    });
  } catch (err) {
    console.error("updateShape error ->", err);
    return res.status(500).json({ error: "DB error", details: err.message });
  }
};



export const deleteShape = async (req, res) => {
  try {
    console.log("deleteShape backend body:", req.body);

    const { id } = req.body;
    const rawIndex = req.body.shape; 

    console.log("User ID for deletion:", id, "rawIndex:", rawIndex);

    if (!id) return res.status(400).json({ error: "user id required" });
   


    const index = Number(rawIndex);
  

    
    const result = await db.query(
      "SELECT shapes FROM layouts WHERE user_id = $1",
      [id]
    );
    console.log("Fetched rows for deletion:", result.rows);

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "layout not found" });
    }


    let shapes = result.rows[0].shapes;

    
    if (shapes == null) shapes = [];
    else if (typeof shapes === "string") {
    
      try {
        shapes = JSON.parse(shapes);
      } catch (e) {
        console.warn("shapes string parse failed, coercing to empty array:", e);
        shapes = [];
      }
    }

    if (!Array.isArray(shapes) && typeof shapes === "object" && shapes !== null) {
      if (Array.isArray(shapes.shapes)) shapes = shapes.shapes;
      else if (Array.isArray(shapes.data)) shapes = shapes.data;
      else {
        console.warn("shapes is an object but not array-like, coercing to empty array");
        shapes = [];
      }
    }

    if (!Array.isArray(shapes)) {
      return res.status(500).json({ error: "internal: shapes not an array after normalisation" });
    }

    console.log("Normalized shapes before deletion:", shapes);

    if (index < 0 || index >= shapes.length) {
      return res.status(400).json({ error: "index out of range" });
    }

   
    const removed = shapes.splice(index, 1);
    console.log("Removed item:", removed);


    const update = await db.query(
      `UPDATE layouts
         SET shapes = $1::jsonb
       WHERE user_id = $2
       RETURNING shapes`,
      [JSON.stringify(shapes), id]
    );

    return res.json({
      msg: "shape deleted",
      layouts: { shapes: update.rows[0].shapes }
    });
  } catch (err) {
    console.error("deleteShape error:", err);
    return res.status(500).json({ error: "server error", details: err.message });
  }
};



export const getShapesForUser = async (req, res) => {
  try {
    const userId = Number(req.params.id);
    if (!userId) return res.status(400).json({ error: 'invalid user id' });

    const r = await db.query('SELECT shapes FROM layouts WHERE user_id = $1', [userId]);
    return res.json({ shapes: r.rows[0]?.shapes ?? [] });
  } catch (err) {
    console.error('getShapes error ->', err);
    return res.status(500).json({ error: 'DB error' });
  }
};
