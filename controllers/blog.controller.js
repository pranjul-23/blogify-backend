const blogService = require("../services/blog.service");
const { redis, getIsRedisConnected } = require("../config/redis");
const { invalidateBlogsCache } = require("../utils/helper");
const { CACHE_KEYS } = require("../utils/constant");

/**
 * Validates required blog input fields and returns structured field errors.
 */
function validateBlogPayload({ title, description, category, blogImageKey }) {
  const errors = {};
  if (!title?.trim()) errors.title = ["Title is required"];
  if (!description?.trim()) errors.description = ["Description is required"];
  if (!Number.isInteger(category)) errors.category = ["Category is required"];
  if (!blogImageKey?.trim()) errors.blogImageKey = ["Blog image is required"];
  return errors;
}

// GET /api/blogs
async function handleGetAllBlogs(req, res, next) {
  try {
    if (getIsRedisConnected()) {
      try {
        const cachedBlogs = await redis.get(CACHE_KEYS.ALL_BLOGS);
        if (cachedBlogs) {
          res.setHeader("X-Cache-Status", "HIT");
          return res.status(200).json({
            success: true,
            message: "Blogs fetched successfully.",
            data: JSON.parse(cachedBlogs),
          });
        }
      } catch (cacheErr) {
        console.warn("[Redis Cache Read Error]:", cacheErr.message);
      }
    }

    const blogs = await blogService.getAllBlogs();

    if (getIsRedisConnected() && blogs) {
      redis
        .set(
          CACHE_KEYS.ALL_BLOGS,
          JSON.stringify(blogs),
          "EX",
          CACHE_KEYS.TTL_SECONDS || 60,
        )
        .catch((err) =>
          console.warn("[Redis Cache Write Error]:", err.message),
        );
    }

    res.setHeader("X-Cache-Status", "MISS");
    return res.status(200).json({
      success: true,
      message: "Blogs fetched successfully.",
      data: { blogs },
    });
  } catch (error) {
    return next(error);
  }
}

// POST /api/blogs
async function handleCreateBlog(req, res, next) {
  try {
    const { title, description, category, blogImageKey } = req.body;
    const errors = validateBlogPayload({
      title,
      description,
      category,
      blogImageKey,
    });

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        success: false,
        message: "Validation failed.",
        errors,
      });
    }

    const blog = await blogService.createBlog({
      title,
      description,
      category,
      blogImageKey,
      authorId: req.user._id,
    });

    await invalidateBlogsCache();

    return res.status(201).json({
      success: true,
      message: "Blog created successfully.",
      data: blog,
    });
  } catch (error) {
    return next(error);
  }
}

// GET /api/blogs/categories
async function handleGetBlogCategories(req, res, next) {
  const CATEGORY_CACHE_KEY = CACHE_KEYS?.ALL_CATEGORIES || "blogs:categories";

  try {
    if (getIsRedisConnected()) {
      try {
        const cachedCategories = await redis.get(CATEGORY_CACHE_KEY);
        if (cachedCategories) {
          res.setHeader("X-Cache-Status", "HIT");
          return res.status(200).json({
            success: true,
            message: "Categories fetched successfully.",
            data: JSON.parse(cachedCategories),
          });
        }
      } catch (cacheErr) {
        console.warn("[Redis Cache Read Error]:", cacheErr.message);
      }
    }

    const categories = await blogService.getCategories();

    if (getIsRedisConnected() && categories) {
      redis
        .set(
          CATEGORY_CACHE_KEY,
          JSON.stringify(categories),
          "EX",
          CACHE_KEYS?.TTL_SECONDS || 300,
        )
        .catch((err) =>
          console.warn("[Redis Cache Write Error]:", err.message),
        );
    }

    res.setHeader("X-Cache-Status", "MISS");
    return res.status(200).json({
      success: true,
      message: "Categories fetched successfully.",
      data: categories,
    });
  } catch (error) {
    return next(error);
  }
}

// GET /api/blogs/my-blogs
async function handleGetMyBlogs(req, res, next) {
  try {
    const blogs = await blogService.getMyBlogs(req.user._id);
    return res.status(200).json({
      success: true,
      message: "Blogs fetched successfully.",
      data: blogs,
    });
  } catch (error) {
    return next(error);
  }
}

// GET /api/blogs/:id
async function handleGetBlogByID(req, res, next) {
  try {
    const blog = await blogService.getBlogById(req.params.id);

    return res.status(200).json({
      success: true,
      message: "Blog fetched successfully.",
      data: blog,
    });
  } catch (error) {
    return next(error);
  }
}

// PUT /api/blogs/:id
async function handleUpdateBlog(req, res, next) {
  try {
    const { title, description, category, blogImageKey } = req.body;
    const errors = validateBlogPayload({
      title,
      description,
      category,
      blogImageKey,
    });

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        success: false,
        message: "Validation failed.",
        errors,
      });
    }

    const updatedBlog = await blogService.updateBlog({
      blogId: req.params.id,
      authorId: req.user._id,
      title,
      description,
      category,
      blogImageKey,
    });

    await invalidateBlogsCache(req.params.id);

    return res.status(200).json({
      success: true,
      message: "Blog updated successfully.",
      data: updatedBlog,
    });
  } catch (error) {
    return next(error);
  }
}

// DELETE /api/blogs/:id
async function handleDeleteBlog(req, res, next) {
  try {
    await blogService.deleteBlog({
      blogId: req.params.id,
      authorId: req.user._id,
    });

    await invalidateBlogsCache(req.params.id);

    return res.status(200).json({
      success: true,
      message: "Blog deleted successfully.",
      data: null,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  handleGetAllBlogs,
  handleCreateBlog,
  handleGetBlogCategories,
  handleGetMyBlogs,
  handleGetBlogByID,
  handleUpdateBlog,
  handleDeleteBlog,
};
