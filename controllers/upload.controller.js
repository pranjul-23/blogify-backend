const { uploadToS3 } = require("../services/upload.service");

async function handleFileUpload(req, res) {
  try {
    const { folder } = req.body;

    const allowedFolders = ["blogs", "profiles"];
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No file uploaded",
      });
    }
    if (!allowedFolders.includes(folder)) {
      return res.status(400).json({
        success: false,
        message: "Invalid upload folder.",
      });
    }
    const { key, url } = await uploadToS3(folder, req.file);

    return res.status(201).json({
      success: true,
      message: "File uploaded successfully.",
      data: {
        filename: req.file.originalname,
        key, // Save this in blogs.blog_image_key (or users.profile_image_key)
        url, // Use this to preview the uploaded image in Next.js
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error?.message || "Something went wrong.",
    });
  }
}

module.exports = {
  handleFileUpload,
};
