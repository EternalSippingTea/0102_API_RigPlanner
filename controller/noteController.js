const noteService = require("../services/noteService");
const { validateCreateNote, validateUpdateNote } = require("../validations/noteValidation");

// GET /notes?q=&status=done|undone&priority=&build_id=
async function getAll(req, res) {
    const notes = await noteService.list(req.user.id, req.query);
    res.json({ data: notes });
}

// GET /notes/:id
async function getById(req, res) {
    const note = await noteService.getDetail(req.params.id, req.user.id);
    res.json({ data: note });
}

// POST /notes
async function create(req, res) {
    const data = validateCreateNote(req.body);
    const note = await noteService.create(req.user.id, data);
    res.status(201).json({ message: "Catatan berhasil dibuat.", data: note });
}

// PUT /notes/:id
async function update(req, res) {
    const data = validateUpdateNote(req.body);
    const note = await noteService.update(req.params.id, req.user.id, data);
    res.json({ message: "Catatan berhasil diubah.", data: note });
}

// DELETE /notes/:id
async function remove(req, res) {
    await noteService.remove(req.params.id, req.user.id);
    res.json({ message: "Catatan berhasil dihapus." });
}

module.exports = { getAll, getById, create, update, remove };
