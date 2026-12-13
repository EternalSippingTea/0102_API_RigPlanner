const { Op } = require("sequelize");
const db = require("../models");
const AppError = require("../utils/AppError");
const buildService = require("./buildService");

const { BuildNote, PcBuild } = db;

// Sertakan nama konfigurasi; filter where memastikan konfigurasi milik user (REQ-14)
function includeBuild(userId) {
    return { model: PcBuild, as: "build", attributes: ["id", "name"], where: { user_id: userId } };
}

async function getOwned(id, userId) {
    const note = await BuildNote.findOne({ where: { id }, include: [includeBuild(userId)] });
    if (!note) throw new AppError(404, "NOT_FOUND", "Catatan tidak ditemukan.");
    return note;
}

// REQ-59, REQ-63. Filter: status (done/undone), priority, build_id
async function list(userId, query) {
    const { q, status, priority, build_id } = query;
    const where = {};

    if (q && q.trim()) {
        const keyword = `%${q.trim()}%`;
        where[Op.or] = [{ title: { [Op.iLike]: keyword } }, { content: { [Op.iLike]: keyword } }];
    }
    if (status === "done") where.is_done = true;
    if (status === "undone") where.is_done = false;
    if (priority) where.priority = priority;
    if (build_id) where.build_id = build_id;

    return BuildNote.findAll({
        where,
        include: [includeBuild(userId)],
        order: [["is_done", "ASC"], ["created_at", "DESC"]]
    });
}

// REQ-60
async function getDetail(id, userId) {
    return getOwned(id, userId);
}

// REQ-58: konfigurasi harus milik user, status awal belum selesai
async function create(userId, data) {
    await buildService.getOwned(data.build_id, userId);
    const note = await BuildNote.create({ ...data, is_done: false });
    return getOwned(note.id, userId);
}

// REQ-61
async function update(id, userId, data) {
    const note = await getOwned(id, userId);
    await note.update(data);
    return getOwned(note.id, userId);
}

// REQ-62
async function remove(id, userId) {
    const note = await getOwned(id, userId);
    await note.destroy();
}

module.exports = { list, getDetail, create, update, remove };
