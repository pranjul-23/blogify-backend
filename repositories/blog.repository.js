const { query, withTransaction } = require("../config/db");
const { buildOciPublicUrl } = require("../utils/helper");

function mapBlogRow(row) {
  if (!row) return null;

  return {
    _id: row.id, // Backwards compatibility
    title: row.title,
    description: row.description,
    blogImageKey: row.blog_image_key,
    blogImage: buildOciPublicUrl(row.blog_image_key),
    publishedAt: row.published_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    category: {
      id: row.category_id,
      name: row.category_name,
    },
    createdBy: {
      _id: row.author_id,
      fullName: row.author_name,
      profileImage: buildOciPublicUrl(row.author_profile_image) || "",
    },
  };
}

const BASE_BLOG_SELECT = `
  SELECT
    b.id,
    b.title,
    b.description,
    b.blog_image_key,
    b.created_at,
    b.updated_at,
    c.id AS category_id,
    c.name AS category_name,
    u.id AS author_id,
    u.full_name AS author_name,
    u.profile_image_key AS author_profile_image
  FROM blogs b
  INNER JOIN categories c ON b.category_id = c.id
  INNER JOIN users u ON b.created_by = u.id
`;

async function findAll() {
  const sql = `
    ${BASE_BLOG_SELECT}
    ORDER BY b.created_at DESC
    LIMIT 20
  `;

  const result = await query(sql);
  return result.rows.map(mapBlogRow);
}

async function findById(blogId, dbClient = { query }) {
  const sql = `
    ${BASE_BLOG_SELECT}
    WHERE b.id = $1
  `;

  const result = await dbClient.query(sql, [blogId]);
  return mapBlogRow(result.rows[0]);
}

async function findByAuthorId(authorId) {
  const sql = `
    ${BASE_BLOG_SELECT}
    WHERE b.created_by = $1
    ORDER BY b.created_at DESC
  `;

  const result = await query(sql, [authorId]);
  return result.rows.map(mapBlogRow);
}

async function create({
  title,
  description,
  category,
  blogImageKey,
  createdBy,
}) {
  return withTransaction(async (client) => {
    const catResult = await client.query(
      `INSERT INTO categories (name)
       VALUES ($1)
       ON CONFLICT (name) DO UPDATE SET name = EXCLUDED.name
       RETURNING id`,
      [category],
    );

    const categoryId = catResult.rows[0].id;

    const blogResult = await client.query(
      `INSERT INTO blogs (title, description, category_id, blog_image_key, created_by)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id`,
      [
        title.trim(),
        description.trim(),
        categoryId,
        blogImageKey.trim(),
        createdBy,
      ],
    );

    // Read using the active transaction client so the uncommitted row is visible
    return findById(blogResult.rows[0].id, client);
  });
}

async function updateById({
  blogId,
  authorId,
  title,
  description,
  category,
  blogImageKey,
}) {
  return withTransaction(async (client) => {
    const existing = await client.query(
      `SELECT created_by FROM blogs WHERE id = $1`,
      [blogId],
    );

    if (existing.rows.length === 0) {
      const err = new Error("Blog not found.");
      err.statusCode = 404;
      throw err;
    }

    if (existing.rows[0].created_by !== authorId) {
      const err = new Error("You are not authorized to edit this blog.");
      err.statusCode = 403;
      throw err;
    }

    // const catResult = await client.query(
    //   `INSERT INTO categories (name)
    //    VALUES ($1)
    //    ON CONFLICT (name) DO UPDATE SET name = EXCLUDED.name
    //    RETURNING id`,
    //   [category],
    // );

    await client.query(
      `UPDATE blogs
       SET title = $1,
           description = $2,
           category_id = $3,
           blog_image_key = $4,
           updated_at = NOW()
       WHERE id = $5`,
      [
        title.trim(),
        description.trim(),
        Number(category),
        blogImageKey.trim(),
        blogId,
      ],
    );

    return findById(blogId, client);
  });
}

async function deleteById(blogId, authorId) {
  const existing = await query(`SELECT created_by FROM blogs WHERE id = $1`, [
    blogId,
  ]);

  if (existing.rows.length === 0) {
    const err = new Error("Blog not found.");
    err.statusCode = 404;
    throw err;
  }

  if (existing.rows[0].created_by !== authorId) {
    const err = new Error("You are not authorized to delete this blog.");
    err.statusCode = 403;
    throw err;
  }

  await query(`DELETE FROM blogs WHERE id = $1`, [blogId]);
  return true;
}

async function findAllCategories() {
  const result = await query(
    `SELECT id, name FROM categories ORDER BY name ASC`,
  );
  return result.rows;
}

module.exports = {
  findAll,
  findById,
  findByAuthorId,
  create,
  updateById,
  deleteById,
  findAllCategories,
};
