const multer = require("multer");
const { storage } = require("../config/cloudinary");

// Files go straight to Cloudinary via the storage engine; multer just
// parses the multipart/form-data request. Max 4MB (fits Vercel 4.5MB body cap), images only.
const upload = multer({
  storage,
  limits: { fileSize: 4 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith("image/")) {
      return cb(new Error("Only image files are allowed"));
    }
    cb(null, true);
  },
});

module.exports = upload;
