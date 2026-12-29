require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const User = require("./models/User");
const Store = require("./models/Store");
const Product = require("./models/Product");

const SEED_PASSWORD = process.env.SEED_DEMO_PASSWORD || "ArtisanSeed2026";

const CATALOG = [
  {
    vendorName: "Aarav Mehta",
    email: "royalclay@artisanscorner.demo",
    storeName: "Royal Clay Studio",
    storeDesc: "Wheel-thrown stoneware, heirloom terracotta vases, and hand-glazed ceramic tableware.",
    category: "Pottery & Ceramics",
    images: [
      "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=800&q=80",
      "https://images.unsplash.com/photo-1610701596007-11502861dcfa?w=800&q=80",
      "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=800&q=80",
      "https://images.unsplash.com/photo-1594631252845-29fc4cc8cde9?w=800&q=80",
    ],
    items: [
      "Amphora Vase", "Stoneware Teapot", "Serving Platter", "Ceramic Pitcher", "Fluted Bowl",
      "Matcha Cup", "Incense Burner", "Espresso Mug", "Dinner Plate", "Soup Tureen",
      "Planter Pot", "Oil Cruet", "Salad Bowl", "Carafe Set", "Tea Caddy",
      "Butter Dish", "Tumbler Pair", "Cake Stand", "Ring Dish", "Bud Vase",
      "Fruit Basket", "Wall Vessel", "Pour-Over Dripper", "Table Centerpiece", "Wine Chiller",
    ],
    adjectives: ["Terracotta", "Ivory Glazed", "Obsidian", "Cobalt Rim", "Sandstone"],
    priceRange: [399, 2499],
  },
  {
    vendorName: "Meenakshi Sundaram",
    email: "kanchiloom@artisanscorner.demo",
    storeName: "Kanchipuram Loom House",
    storeDesc: "Handloom mulberry silk, zari-bordered stoles, and artisan-woven heirloom textiles.",
    category: "Textiles & Silk",
    images: [
      "https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?w=800&q=80",
      "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=800&q=80",
      "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&q=80",
    ],
    items: [
      "Silk Scarf", "Zari Stole", "Table Runner", "Cushion Cover", "Throw Blanket",
      "Loom Shawl", "Linen Napkin Set", "Tapestry Hang", "Pocket Square", "Bedspread",
      "Pashmina Wrap", "Quilted Mat", "Curtain Panel", "Sash Belt", "Silk Saree",
      "Banarasi Dupatta", "Embroidered Pillow", "Khadi Apron", "Tea Towel Set", "Prayer Rug",
      "Jacquard Throw", "Silk Ribbon Pack", "Block-Print Quilt", "Handwoven Tote", "Mantle Scarf",
    ],
    adjectives: ["Royal Gold", "Crimson Zari", "Indigo Dyed", "Saffron Weave", "Ivory Silk"],
    priceRange: [899, 14999],
  },
  {
    vendorName: "Kavya Iyer",
    email: "zariatelier@artisanscorner.demo",
    storeName: "Zari & Gold Atelier",
    storeDesc: "Small-batch heirloom gold-plated jewelry, hand-set stones, and filigree ornaments.",
    category: "Jewelry & Metals",
    images: [
      "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800&q=80",
      "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&q=80",
      "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&q=80",
      "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=800&q=80",
    ],
    items: [
      "Signet Ring", "Filigree Necklace", "Drop Earrings", "Cuff Bracelet", "Pendant Chain",
      "Hoop Pair", "Choker Collar", "Bangle Stack", "Locket Charm", "Anklet Chain",
      "Statement Brooch", "Hair Pin", "Pearl Studs", "Gemstone Ring", "Layered Chain",
      "Coin Pendant", "Ear Climber", "Medallion", "Bridal Maang Tikka", "Bar Necklace",
      "Bezel Studs", "Twisted Band", "Charm Bracelet", "Heirloom Cuff", "Sapphire Ring",
    ],
    adjectives: ["Antique Gold", "Hammered Brass", "Brushed Vermeil", "Gilded Filigree", "Burnished"],
    priceRange: [599, 6499],
  },
  {
    vendorName: "Vikramaditya Rao",
    email: "deccanbrass@artisanscorner.demo",
    storeName: "Deccan Brass Works",
    storeDesc: "Sand-cast brass lamps, ritual vessels, and antique-finished gallery home accents.",
    category: "Brass & Decor",
    images: [
      "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=800&q=80",
      "https://images.unsplash.com/photo-1540932239986-30128078f3c5?w=800&q=80",
      "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800&q=80",
    ],
    items: [
      "Oil Lamp", "Table Bell", "Candle Sconce", "Urli Bowl", "Incense Holder",
      "Photo Frame", "Trinket Box", "Wall Mirror", "Bookend Pair", "Lantern",
      "Serving Tray", "Coaster Set", "Chime Bell", "Door Knocker", "Desk Globe",
      "Vase Stand", "Taper Holder", "Mortar & Pestle", "Tea Strainer", "Peacock Figurine",
      "Hanging Pendant", "Napkin Ring Set", "Jewelry Tree", "Letter Opener", "Aroma Diffuser",
    ],
    adjectives: ["Aged Brass", "Engraved", "Palace Finish", "Antique Bronze", "Hand-Cast"],
    priceRange: [499, 4999],
  },
  {
    vendorName: "Rohan Deshmukh",
    email: "cedarteak@artisanscorner.demo",
    storeName: "Cedar & Teak Guild",
    storeDesc: "Hand-carved teak, rosewood, and walnut furniture accents shaped with traditional joinery.",
    category: "Woodcraft",
    images: [
      "https://images.unsplash.com/photo-1549497538-303791108f95?w=800&q=80",
      "https://images.unsplash.com/photo-1538688525198-9b88f6f53126?w=800&q=80",
      "https://images.unsplash.com/photo-1513694203232-719a280e022f?w=800&q=80",
    ],
    items: [
      "Carving Board", "Keepsake Box", "Side Stool", "Serving Platter", "Spice Rack",
      "Book Stand", "Jewel Chest", "Valet Tray", "Wall Shelf", "Salad Servers",
      "Coaster Box", "Candle Pillar", "Key Holder", "Desk Organizer", "Tea Tray",
      "Folding Screen", "Mirror Frame", "Coat Hook Rail", "Fruit Bowl", "Wine Rack",
      "Chess Board", "Pen Stand", "Magazine Holder", "Sculpted Vase", "Corner Table",
    ],
    adjectives: ["Burma Teak", "Dark Walnut", "Rosewood", "Oiled Cedar", "Hand-Carved"],
    priceRange: [699, 8999],
  },
  {
    vendorName: "Ananya Kapoor",
    email: "saffronhide@artisanscorner.demo",
    storeName: "Saffron Hide Craft",
    storeDesc: "Vegetable-tanned full-grain leather bags, folios, and saddle-stitched travel goods.",
    category: "Leather Goods",
    images: [
      "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800&q=80",
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80",
      "https://images.unsplash.com/photo-1627123424574-724758594e93?w=800&q=80",
    ],
    items: [
      "Saddle Tote", "Messenger Bag", "Bifold Wallet", "Travel Duffle", "Journal Cover",
      "Crossbody Satchel", "Card Holder", "Passport Folio", "Watch Roll", "Belt Strap",
      "Laptop Sleeve", "Coin Pouch", "Clutch Purse", "Key Fob", "Dopp Kit",
      "Eyeglass Case", "Backpack", "Camera Strap", "Luggage Tag", "Briefcase",
      "Cord Organizer", "Coin Tray", "Valet Catchall", "Bookmark Set", "Mini Satchel",
    ],
    adjectives: ["Cognac", "Espresso", "Saddle Tan", "Chestnut", "Obsidian"],
    priceRange: [499, 5499],
  },
  {
    vendorName: "Devika Nair",
    email: "rajapigment@artisanscorner.demo",
    storeName: "Rajasthani Pigment Co.",
    storeDesc: "Original mineral-pigment canvases, miniature artworks, and signed archival prints.",
    category: "Fine Art & Paintings",
    images: [
      "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=800&q=80",
      "https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=800&q=80",
      "https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?w=800&q=80",
    ],
    items: [
      "Oil Canvas", "Miniature Painting", "Gold Leaf Study", "Botanical Print", "Portrait Study",
      "Courtyard Scene", "Floral Still Life", "Triptych Panel", "Archival Lithograph", "Ink Sketch",
      "Landscape Oil", "Abstract Gold", "Mandala Art", "Lotus Panel", "Palace Archway",
      "Watercolor Print", "Peacock Study", "Monsoon Dusk", "Nocturne Canvas", "Fresco Panel",
      "Seascape Oil", "Gouache Folio", "Silk Scroll", "Charcoal Study", "Gallery Diptych",
    ],
    adjectives: ["Gilded", "Heritage", "Mineral", "Signed", "Collector"],
    priceRange: [1499, 18500],
  },
  {
    vendorName: "Siddharth Verma",
    email: "mysorescent@artisanscorner.demo",
    storeName: "Mysore Scent & Wax",
    storeDesc: "Small-batch beeswax & soy candles infused with sandalwood, jasmine, oud, and amber.",
    category: "Candles & Fragrance",
    images: [
      "https://images.unsplash.com/photo-1603006905003-be475563bc59?w=800&q=80",
      "https://images.unsplash.com/photo-1602874801007-bd458bb1b8b6?w=800&q=80",
      "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=800&q=80",
    ],
    items: [
      "Sandalwood Candle", "Oud Amber Jar", "Jasmine Pillar", "Rosewater Votive", "Vetiver Diffuser",
      "Bergamot Tin", "Cedarwood Vessel", "Incense Cones", "Lotus Wax Melt", "Saffron Candle",
      "Cardamom Jar", "Fig Leaf Taper", "Neroli Mist", "Vanilla Resin", "Ambergris Oil",
      "Myrrh Burner Set", "Champa Sticks", "Honey Beeswax", "Patchouli Candle", "Tea Rose Jar",
      "Frankincense Trio", "Lemongrass Oil", "Spiced Chai Tin", "Night Blossom", "Royal Gift Set",
    ],
    adjectives: ["Hand-Poured", "Pure Beeswax", "Reserve", "Artisan", "Botanical"],
    priceRange: [249, 1299],
  },
];

async function run() {
  await connectDB();

  const shouldReset = process.argv.includes("--reset");
  if (shouldReset) {
    const removed = await Product.deleteMany({ imagePublicId: /^seed_product_/ });
    console.log(`Cleared ${removed.deletedCount} previous seeded products for INR refresh.`);
  } else {
    const existingSeeded = await Product.countDocuments({ imagePublicId: /^seed_product_/ });
    if (existingSeeded >= 200) {
      console.log(`Already seeded: ${existingSeeded} products exist. Pass --reset to refresh.`);
      process.exit(0);
    }
  }

  let seq = 1;
  const toInsert = [];

  for (const cat of CATALOG) {
    let vendor = await User.findOne({ email: cat.email });
    if (!vendor) {
      vendor = await User.create({
        name: cat.vendorName,
        email: cat.email,
        password: SEED_PASSWORD,
        roles: ["buyer", "vendor"],
      });
    }

    let store = await Store.findOne({ owner: vendor._id });
    if (!store) {
      store = await Store.create({
        owner: vendor._id,
        name: cat.storeName,
        description: cat.storeDesc,
      });
      vendor.store = store._id;
      if (!vendor.roles.includes("vendor")) vendor.roles.push("vendor");
      await vendor.save();
    }

    for (let i = 0; i < cat.items.length; i++) {
      const publicId = `seed_product_${seq}`;
      const adj = cat.adjectives[i % cat.adjectives.length];
      const itemName = `${adj} ${cat.items[i]}`;
      const [minP, maxP] = cat.priceRange;
      // Round prices cleanly to retail-friendly Indian Rupees (ending in 49 or 99)
      const rawPrice = minP + ((seq * 137) % Math.max(1, maxP - minP));
      const price = Math.max(minP, Math.round(rawPrice / 50) * 50 - 1);
      const stock = 5 + ((seq * 7) % 30);
      const ratingAverage = Number((4.1 + ((seq * 3) % 10) * 0.09).toFixed(1));
      const ratingCount = 4 + ((seq * 11) % 62);
      const imageUrl = cat.images[i % cat.images.length];

      toInsert.push({
        vendor: vendor._id,
        store: store._id,
        name: itemName,
        description: `Handcrafted ${itemName.toLowerCase()} created by ${cat.storeName} in small batches. Each piece reflects heritage ${cat.category.toLowerCase()} artistry, finished by hand for collectors and refined interiors.`,
        price,
        category: cat.category,
        stock,
        imageUrl,
        imagePublicId: publicId,
        ratingAverage: Math.min(5, ratingAverage),
        ratingCount,
        isActive: true,
      });
      seq++;
    }
  }

  // Filter out any already-present seed_product_N IDs for clean idempotency
  const existingIds = new Set(
    (await Product.find({ imagePublicId: /^seed_product_/ }, { imagePublicId: 1 })).map(
      (p) => p.imagePublicId
    )
  );
  const freshDocs = toInsert.filter((d) => !existingIds.has(d.imagePublicId));

  if (freshDocs.length > 0) {
    await Product.insertMany(freshDocs);
  }

  const totalProducts = await Product.countDocuments();
  const totalStores = await Store.countDocuments();
  const totalUsers = await User.countDocuments();

  console.log(`SEED COMPLETE: inserted=${freshDocs.length} | totalProducts=${totalProducts} | totalStores=${totalStores} | totalUsers=${totalUsers}`);
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
