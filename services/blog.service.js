const blogRepository = require("../repositories/blog.repository");

async function getAllBlogs() {
  return blogRepository.findAll();
}

async function getBlogById(blogId) {
  const blog = await blogRepository.findById(blogId);
  if (!blog) {
    const err = new Error("Blog not found.");
    err.statusCode = 404;
    throw err;
  }
  return blog;
}

async function getMyBlogs(authorId) {
  return blogRepository.findByAuthorId(authorId);
}

async function createBlog({
  title,
  description,
  category,
  blogImageKey,
  authorId,
}) {
  return blogRepository.create({
    title,
    description,
    category,
    blogImageKey,
    createdBy: authorId,
  });
}

async function updateBlog({
  blogId,
  authorId,
  title,
  description,
  category,
  blogImageKey,
}) {
  return blogRepository.updateById({
    blogId,
    authorId,
    title,
    description,
    category,
    blogImageKey,
  });
}

async function deleteBlog({ blogId, authorId }) {
  return blogRepository.deleteById(blogId, authorId);
}

async function getCategories() {
  return blogRepository.findAllCategories();
}

module.exports = {
  getAllBlogs,
  getBlogById,
  getMyBlogs,
  createBlog,
  updateBlog,
  deleteBlog,
  getCategories,
};
