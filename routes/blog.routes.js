const { Router } = require("express");
const { requireAuth } = require("../middlewares/auth.middleware");

const {
  handleGetAllBlogs,
  handleCreateBlog,
  handleGetBlogCategories,
  handleGetBlogByID,
  handleUpdateBlog,
  handleDeleteBlog,
  handleGetMyBlogs,
} = require("../controllers/blog.controller");

const router = Router();

router.get("/", handleGetAllBlogs);
router.get("/categories", handleGetBlogCategories);

router.get("/my-blogs", requireAuth, handleGetMyBlogs);
router.post("/create", requireAuth, handleCreateBlog);

router.get("/:id", handleGetBlogByID);
router.put("/update/:id", requireAuth, handleUpdateBlog);
router.delete("/delete/:id", requireAuth, handleDeleteBlog);

module.exports = router;
