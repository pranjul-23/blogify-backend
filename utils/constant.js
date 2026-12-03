const CACHE_KEYS = {
  ALL_BLOGS: "blogs:all",
  TTL_SECONDS: 300, // Cache for 5 minutes,
  BLOG_BY_ID: (id) => `blogs:${id}`,
};

module.exports = {
  CACHE_KEYS,
};
