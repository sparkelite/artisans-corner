const Product = require("../models/Product");
const Store = require("../models/Store");
const { cloudinary } = require("../config/cloudinary");

// @route GET /api/products  (public, supports ?search=&category=&page=&limit=)
const getProducts = async (req, res) => {
  const { search, category, page = 1, limit = 12 } = req.query;
  const query = { isActive: true };
  if (category) query.category = category;
  if (search) query.$text = { $search: search };

  const skip = (Number(page) - 1) * Number(limit);
  const [products, total] = await Promise.all([
    Product.find(query)
      .populate("store", "name logoUrl")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    Product.countDocuments(query),
  ]);

  res.json({ products, total, page: Number(page), pages: Math.ceil(total / limit) });
};

// @route GET /api/products/:id  (public)
const getProductById = async (req, res) => {
  const product = await Product.findById(req.params.id).populate("store", "name logoUrl description");
  if (!product) return res.status(404).json({ message: "Product not found" });
  res.json(product);
};

// @route POST /api/products  (vendor only, multipart/form-data with "image")
const createProduct = async (req, res) => {
  const { name, description, price, category, stock } = req.body;
  if (!name || !description || !price) {
    return res.status(400).json({ message: "Name, description and price are required" });
  }
  if (!req.file) return res.status(400).json({ message: "Product image is required" });

  const store = await Store.findOne({ owner: req.user._id });
  if (!store) return res.status(400).json({ message: "You must create a store first" });

  const product = await Product.create({
    vendor: req.user._id,
    store: store._id,
    name,
    description,
    price: Number(price),
    category,
    stock: Number(stock) || 1,
    imageUrl: req.file.path, // Cloudinary secure_url (multer-storage-cloudinary sets this)
    imagePublicId: req.file.filename, // Cloudinary public_id
  });

  res.status(201).json(product);
};

// @route PUT /api/products/:id  (vendor only, must own the product)
const updateProduct = async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: "Product not found" });
  if (String(product.vendor) !== String(req.user._id)) {
    return res.status(403).json({ message: "You do not own this product" });
  }

  const fields = ["name", "description", "price", "category", "stock", "isActive"];
  fields.forEach((f) => {
    if (req.body[f] !== undefined) product[f] = req.body[f];
  });

  // Replace image if a new one was uploaded
  if (req.file) {
    if (product.imagePublicId) {
      await cloudinary.uploader.destroy(product.imagePublicId).catch(() => {});
    }
    product.imageUrl = req.file.path;
    product.imagePublicId = req.file.filename;
  }

  await product.save();
  res.json(product);
};

// @route DELETE /api/products/:id  (vendor only, must own the product)
const deleteProduct = async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: "Product not found" });
  if (String(product.vendor) !== String(req.user._id)) {
    return res.status(403).json({ message: "You do not own this product" });
  }

  if (product.imagePublicId) {
    await cloudinary.uploader.destroy(product.imagePublicId).catch(() => {});
  }
  await product.deleteOne();
  res.json({ message: "Product deleted" });
};

// @route GET /api/products/vendor/mine  (vendor only) - for the dashboard table
const getMyProducts = async (req, res) => {
  const products = await Product.find({ vendor: req.user._id }).sort({ createdAt: -1 });
  res.json(products);
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getMyProducts,
};
