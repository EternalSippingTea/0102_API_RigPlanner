const buildItemService = require("../services/buildItemService");
const { validateAddItem, validateUpdateItem } = require("../validations/buildItemValidation");

// GET /builds/:id/items?q=&category=
async function getAll(req, res) {
    const items = await buildItemService.list(req.params.id, req.user.id, req.query);
    res.json({ data: items });
}

// POST /builds/:id/items
async function create(req, res) {
    validateAddItem(req.body);
    const item = await buildItemService.add(req.params.id, req.user.id, req.body);
    res.status(201).json({ message: "Komponen berhasil dipasang.", data: item });
}

// PUT /builds/:id/items/:itemId
async function update(req, res) {
    validateUpdateItem(req.body);
    const item = await buildItemService.update(req.params.id, req.params.itemId, req.user.id, req.body);
    res.json({ message: "Komponen terpasang berhasil diubah.", data: item });
}

// DELETE /builds/:id/items/:itemId
async function remove(req, res) {
    await buildItemService.remove(req.params.id, req.params.itemId, req.user.id);
    res.json({ message: "Komponen berhasil dilepas." });
}

module.exports = { getAll, create, update, remove };
