const { redis, getIsRedisConnected } = require("../config/redis");
const { CACHE_KEYS } = require("./constant");

const invalidateBlogsCache = async (blogId = null) => {
  if (!getIsRedisConnected()) return;

  try {
    const keysToDelete = [CACHE_KEYS.ALL_BLOGS];
    if (blogId) {
      keysToDelete.push(CACHE_KEYS.BLOG_BY_ID(blogId));
    }

    await redis.del(...keysToDelete);
    console.log("[Redis] Cleared blogs cache:", keysToDelete);
  } catch (err) {
    console.warn("[Redis Cache Invalidation Error]:", err.message);
  }
};

// utils/ociUrl.js (or directly at the top of services/blog.service.js)
function buildOciPublicUrl(objectKey) {
  if (!objectKey) return null;

  // Guard: if a full URL was already stored, return it as-is
  if (objectKey.startsWith("http://") || objectKey.startsWith("https://")) {
    return objectKey;
  }

  const region = process.env.OCI_REGION;
  const namespace = process.env.OCI_NAMESPACE;
  const bucket = process.env.OCI_BUCKET_NAME;

  const encodedKey = objectKey
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");

  return `https://objectstorage.${region}.oraclecloud.com/n/${namespace}/b/${bucket}/o/${encodedKey}`;
}

module.exports = {
  invalidateBlogsCache,
  buildOciPublicUrl,
};
