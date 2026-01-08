const queries = require("../models/queries");
const cloudinary = require("cloudinary").v2;

// Configuration
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

exports.postUpload = async (req, res) => {
  // Get current folder from request body or query
  const folderId = req.body.folderId ? parseInt(req.body.folderId) : null;

  console.log("Upload attempt - Files received:", req.files?.length || 0);
  console.log("Folder ID:", folderId);

  if (!req.files || req.files.length === 0) {
    console.log("No files in request");
    return res.status(400).send("No files uploaded");
  }

  try {
    req.files.forEach((file) => {
      if (file.size > 100 * 1024 * 1024) {
        // 100 MB limit
        console.log(
          `File too large: ${file.originalname} (${file.size} bytes)`
        );
        return res.status(400).send(`File too large: ${file.originalname}`);
      }
    });

    await Promise.all(
      req.files.map(async (file) => {
        // Generate unique ID for this file
        const uid = `${Date.now()}${Math.round(Math.random() * 1e9)}`;

        // Remove file extension from original name
        const nameWithoutExt = file.originalname.replace(/\.[^/.]+$/, "");
        const publicId = `${uid}_${nameWithoutExt}`;

        // Upload to Cloudinary from buffer
        const cloudinaryResult = await cloudinary.uploader.upload(
          `data:${file.mimetype};base64,${file.buffer.toString("base64")}`,
          {
            public_id: publicId,
            resource_type: "auto",
            folder: "file_uploader",
          }
        );

        console.log("Cloudinary upload success:", cloudinaryResult);

        // Save to database (temporarily without URL until schema is updated)
        await queries.userUploads(
          req.user.id,
          file.originalname,
          uid,
          folderId,
          file.size,
          cloudinaryResult
        );

        console.log("Database save success for:", file.originalname);
      })
    );

    // Redirect back to current folder or root
    if (folderId) {
      res.redirect(`/folder/${folderId}`);
    } else {
      res.redirect("/");
    }
  } catch (error) {
    console.error("Error uploading file: ", error);
    res.status(500).send("Internal Server Error");
  }
};

exports.getPageFiles = async (req, res) => {
  try {
    const files = await queries.getFilesByFolderId(
      req.user.id,
      req.params.folderId
    );
    res.send(files);
  } catch (error) {
    console.error("Error retrieving files: ", error);
    res.status(500).send("Internal Server Error");
  }
};
