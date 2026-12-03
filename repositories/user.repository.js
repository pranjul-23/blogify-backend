const { query } = require("../config/db");

function mapUserRow(row, includePasswordHash = false) {
  if (!row) return null;

  const user = {
    _id: row.id, // Backwards compatibility if generateToken() reads user._id
    fullName: row.full_name,
    email: row.email,
    profileImage: row.profile_image_key,
    avatarStatus: row.avatar_status,
    role: row.role,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };

  if (includePasswordHash) {
    user.passwordHash = row.password_hash;
  }

  return user;
}

async function create({
  fullName,
  email,
  passwordHash,
  profileImage = "",
  role = "USER",
}) {
  const sql = `
      INSERT INTO users(full_name, email, password_hash, profile_image_key, role)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id, full_name, email, profile_image_key, avatar_status, role, created_at, updated_at
    `;

  const params = [
    fullName.trim(),
    email.toLowerCase().trim(),
    passwordHash,
    profileImage,
    role,
  ];

  try {
    const result = await query(sql, params);
    return mapUserRow(result.rows[0]);
  } catch (err) {
    if (err.code === "23505") {
      const duplicateError = new Error(
        "An account with this email already exists.",
      );
      duplicateError.statusCode = 409;
      duplicateError.code = "EMAIL_ALREADY_EXISTS";
      throw duplicateError;
    }
    throw err;
  }
}

async function findByEmailWithPassword(email) {
  const sql = `
      SELECT id, full_name, email, password_hash, profile_image_key, avatar_status, role, created_at, updated_at
      FROM users
      WHERE email = $1
      LIMIT 1
    `;
  const result = await query(sql, [email.toLowerCase().trim()]);
  return mapUserRow(result.rows[0], true);
}

async function findById(id) {
  const sql = `
      SELECT id, full_name, email, profile_image_key, avatar_status, role, created_at, updated_at
      FROM users
      WHERE id = $1
      LIMIT 1
    `;
  const result = await query(sql, [id]);
  return mapUserRow(result.rows[0], false);
}

async function updateProfileImage(
  userId,
  profileImageKey,
  avatarStatus = "READY",
) {
  const sql = `
      UPDATE users
      SET profile_image_key = $1,
          avatar_status = $2,
          updated_at = NOW()
      WHERE id = $3
      RETURNING id, full_name, email, profile_image_key, avatar_status, role, created_at, updated_at
    `;

  const result = await query(sql, [profileImageKey, avatarStatus, userId]);
  return mapUserRow(result.rows[0], false);
}

module.exports = {
  create,
  findByEmailWithPassword,
  findById,
  updateProfileImage,
};
