const { Op } = require("sequelize");
const db = require("../models");
const AppError = require("../utils/AppError");
const componentService = require("./componentService");

const { WishlistItem, Component } = db;

// Tambahkan penanda "Di bawah target" (REQ-53)
function withFlag(item) {
    const data = item.toJSON();
    data.below_target = Number(data.component.price) <= Number(data.target_price);
    return data;
}

async function getOwned(id, userId) {
    const item = await WishlistItem.findOne({
        where: { id, user_id: userId },
        include: [{ model: Component, as: "component" }]
    });
    if (!item) throw new AppError(404, "NOT_FOUND", "Item wishlist tidak ditemukan.");
    return item;
}

// REQ-53, REQ-57
async function list(userId, query) {
    const { q, category, priority } = query;

    const where = { user_id: userId };
    if (priority) where.priority = priority;

    const componentWhere = {};
    if (category) componentWhere.category = category;

    if (q && q.trim()) {
        const keyword = `%${q.trim()}%`;
        // Cari di nama komponen, merek, atau catatan
        where[Op.or] = [
            { "$component.name$": { [Op.iLike]: keyword } },
            { "$component.brand$": { [Op.iLike]: keyword } },
            { notes: { [Op.iLike]: keyword } }
        ];
    }

    const items = await WishlistItem.findAll({
        where,
        include: [{ model: Component, as: "component", where: componentWhere }],
        order: [["created_at", "DESC"]]
    });

    return items.map(withFlag);
}

// REQ-54
async function getDetail(id, userId) {
    return withFlag(await getOwned(id, userId));
}

// REQ-51, REQ-52
async function create(userId, data) {
    await componentService.getAccessible(data.component_id, userId);

    const exists = await WishlistItem.count({ where: { user_id: userId, component_id: data.component_id } });
    if (exists) {
        throw new AppError(409, "DUPLICATE_WISHLIST", "Komponen ini sudah ada di wishlist.", {
            component_id: "Komponen sudah ada di wishlist."
        });
    }

    const item = await WishlistItem.create({ ...data, user_id: userId });
    return getDetail(item.id, userId);
}

// REQ-55
async function update(id, userId, data) {
    const item = await getOwned(id, userId);
    await item.update(data);
    return getDetail(item.id, userId);
}

// REQ-56
async function remove(id, userId) {
    const item = await getOwned(id, userId);
    await item.destroy();
}

module.exports = { list, getDetail, create, update, remove };
