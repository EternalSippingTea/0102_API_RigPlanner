const componentService = require("../services/componentService");
const { validateComponent } = require("../validations/componentValidation");

// GET /components?q=&category=&type=all|builtin|custom&sort=price_asc|price_desc&page=
async function getAll(req, res) {
    const result = await componentService.list(req.user.id, req.query);
    res.json({ data: result.items, pagination: result.pagination });
}

// GET /components/:id
async function getById(req, res) {
    const component = await componentService.getAccessible(req.params.id, req.user.id);
    res.json({ data: component });
}

// POST /components
async function create(req, res) {
    const data = validateComponent(req.body);
    const component = await componentService.create(req.user.id, data);
    res.status(201).json({ message: "Komponen berhasil ditambahkan.", data: component });
}

// PUT /components/:id
async function update(req, res) {
    const data = validateComponent(req.body);
    const component = await componentService.update(req.params.id, req.user.id, data);
    res.json({ message: "Komponen berhasil diubah.", data: component });
}

// DELETE /components/:id
async function remove(req, res) {
    await componentService.remove(req.params.id, req.user.id);
    res.json({ message: "Komponen berhasil dihapus." });
}

module.exports = { getAll, getById, create, update, remove };
