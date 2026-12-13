const buildService = require("../services/buildService");
const { validateBuild } = require("../validations/buildValidation");

// GET /builds?q=&purpose=
async function getAll(req, res) {
    const builds = await buildService.list(req.user.id, req.query);
    res.json({ data: builds });
}

// GET /builds/:id
async function getById(req, res) {
    const build = await buildService.getDetail(req.params.id, req.user.id);
    res.json({ data: build });
}

// GET /builds/:id/summary
async function getSummary(req, res) {
    const summary = await buildService.getSummary(req.params.id, req.user.id);
    res.json({ data: summary });
}

// POST /builds
async function create(req, res) {
    const data = validateBuild(req.body);
    const build = await buildService.create(req.user.id, data);
    res.status(201).json({ message: "Konfigurasi berhasil dibuat.", data: build });
}

// PUT /builds/:id
async function update(req, res) {
    const data = validateBuild(req.body);
    const build = await buildService.update(req.params.id, req.user.id, data);
    res.json({ message: "Konfigurasi berhasil diubah.", data: build });
}

// DELETE /builds/:id
async function remove(req, res) {
    await buildService.remove(req.params.id, req.user.id);
    res.json({ message: "Konfigurasi berhasil dihapus." });
}

module.exports = { getAll, getById, getSummary, create, update, remove };
