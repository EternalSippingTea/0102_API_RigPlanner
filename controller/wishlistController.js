const wishlistService = require("../services/wishlistService");
const { validateCreateWishlist, validateUpdateWishlist } = require("../validations/wishlistValidation");

// GET /wishlist?q=&category=&priority=
async function getAll(req, res) {
    const items = await wishlistService.list(req.user.id, req.query);
    res.json({ data: items });
}

// GET /wishlist/:id
async function getById(req, res) {
    const item = await wishlistService.getDetail(req.params.id, req.user.id);
    res.json({ data: item });
}

// POST /wishlist
async function create(req, res) {
    const data = validateCreateWishlist(req.body);
    const item = await wishlistService.create(req.user.id, data);
    res.status(201).json({ message: "Komponen ditambahkan ke wishlist.", data: item });
}

// PUT /wishlist/:id
async function update(req, res) {
    const data = validateUpdateWishlist(req.body);
    const item = await wishlistService.update(req.params.id, req.user.id, data);
    res.json({ message: "Wishlist berhasil diubah.", data: item });
}

// DELETE /wishlist/:id
async function remove(req, res) {
    await wishlistService.remove(req.params.id, req.user.id);
    res.json({ message: "Item wishlist berhasil dihapus." });
}

module.exports = { getAll, getById, create, update, remove };
