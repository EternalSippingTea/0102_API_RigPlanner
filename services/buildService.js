const { Op } = require("sequelize");
const db = require("../models");
const AppError = require("../utils/AppError");
const { calculateSummary } = require("./compatibilityService");

const { PcBuild, BuildItem, BuildNote, Component } = db;

// Sertakan komponen terpasang beserta data komponennya
const includeItems = {
    model: BuildItem,
    as: "items",
    include: [{ model: Component, as: "component" }]
};

// Ambil konfigurasi milik user (REQ-14). Milik orang lain dianggap tidak ada.
async function getOwned(id, userId, withItems = false) {
    const build = await PcBuild.findOne({
        where: { id, user_id: userId },
        include: withItems ? [includeItems] : []
    });
    if (!build) throw new AppError(404, "NOT_FOUND", "Konfigurasi tidak ditemukan.");
    return build;
}

function toListItem(build) {
    const summary = calculateSummary(build.budget, build.items);
    const { items, ...data } = build.toJSON();
    return {
        ...data,
        total_price: summary.total_price,
        item_count: summary.item_count,
        budget_status: summary.budget_status,
        compatibility_status: summary.compatibility_status
    };
}

// REQ-28, REQ-32
async function list(userId, query) {
    const { q, purpose } = query;
    const where = { user_id: userId };

    if (q && q.trim()) {
        const keyword = `%${q.trim()}%`;
        where[Op.or] = [{ name: { [Op.iLike]: keyword } }, { description: { [Op.iLike]: keyword } }];
    }
    if (purpose) where.purpose = purpose;

    const builds = await PcBuild.findAll({
        where,
        include: [includeItems],
        order: [["created_at", "DESC"]]
    });

    return builds.map(toListItem);
}

// REQ-29: info + komponen terpasang + ringkasan + catatan
async function getDetail(id, userId) {
    const build = await getOwned(id, userId, true);
    const notes = await BuildNote.findAll({ where: { build_id: build.id }, order: [["created_at", "DESC"]] });

    const { items, ...data } = build.toJSON();
    return {
        ...data,
        items,
        summary: calculateSummary(build.budget, build.items),
        notes
    };
}

// REQ-49
async function getSummary(id, userId) {
    const build = await getOwned(id, userId, true);
    return calculateSummary(build.budget, build.items);
}

// Nama unik per user (REQ-27)
async function ensureUniqueName(userId, name, exceptId) {
    const where = { user_id: userId, name: { [Op.iLike]: name } };
    if (exceptId) where.id = { [Op.ne]: exceptId };

    if (await PcBuild.count({ where })) {
        throw new AppError(409, "DUPLICATE_BUILD", "Nama konfigurasi sudah dipakai.", {
            name: "Nama konfigurasi sudah dipakai."
        });
    }
}

// REQ-26
async function create(userId, data) {
    await ensureUniqueName(userId, data.name);
    return PcBuild.create({ ...data, user_id: userId });
}

// REQ-30
async function update(id, userId, data) {
    const build = await getOwned(id, userId);
    await ensureUniqueName(userId, data.name, build.id);
    return build.update(data);
}

// REQ-31: komponen terpasang dan catatan ikut terhapus (ON DELETE CASCADE)
async function remove(id, userId) {
    const build = await getOwned(id, userId);
    await db.sequelize.transaction(async (t) => {
        await BuildItem.destroy({ where: { build_id: build.id }, transaction: t });
        await BuildNote.destroy({ where: { build_id: build.id }, transaction: t });
        await build.destroy({ transaction: t });
    });
}

module.exports = { getOwned, list, getDetail, getSummary, create, update, remove };
