const { Op } = require("sequelize");
const db = require("../models");
const AppError = require("../utils/AppError");
const buildService = require("./buildService");
const componentService = require("./componentService");
const { checkQuantity } = require("../validations/buildItemValidation");

const { BuildItem, Component } = db;

async function getItem(buildId, itemId) {
    const item = await BuildItem.findOne({
        where: { id: itemId, build_id: buildId },
        include: [{ model: Component, as: "component" }]
    });
    if (!item) throw new AppError(404, "NOT_FOUND", "Komponen terpasang tidak ditemukan.");
    return item;
}

// REQ-35, REQ-38
async function list(buildId, userId, query) {
    await buildService.getOwned(buildId, userId);
    const { q, category } = query;

    const where = { build_id: buildId };
    if (category) where.category = category;

    const componentWhere = {};
    if (q && q.trim()) {
        const keyword = `%${q.trim()}%`;
        componentWhere[Op.or] = [{ name: { [Op.iLike]: keyword } }, { brand: { [Op.iLike]: keyword } }];
    }

    const items = await BuildItem.findAll({
        where,
        include: [{ model: Component, as: "component", where: componentWhere }],
        order: [["category", "ASC"]]
    });

    return items.map(item => ({
        ...item.toJSON(),
        subtotal: Number(item.component.price) * item.quantity
    }));
}

// REQ-33, REQ-34, REQ-40
async function add(buildId, userId, body) {
    const build = await buildService.getOwned(buildId, userId);
    const component = await componentService.getAccessible(body.component_id, userId);
    const quantity = checkQuantity(component.category, body.quantity);

    const existing = await BuildItem.findOne({ where: { build_id: build.id, category: component.category } });
    if (existing) {
        throw new AppError(409, "CATEGORY_FILLED", `Kategori ${component.category} sudah terisi. Ganti komponen yang ada.`, {
            existing_item_id: existing.id
        });
    }

    const item = await BuildItem.create({
        build_id: build.id,
        component_id: component.id,
        category: component.category,
        quantity
    });
    return getItem(build.id, item.id);
}

// REQ-36: ganti komponen (kategori sama) dan/atau ubah jumlah
async function update(buildId, itemId, userId, body) {
    const build = await buildService.getOwned(buildId, userId);
    const item = await getItem(build.id, itemId);

    let componentId = item.component_id;
    if (body.component_id !== undefined) {
        const component = await componentService.getAccessible(body.component_id, userId);
        if (component.category !== item.category) {
            throw new AppError(422, "CATEGORY_MISMATCH", `Komponen pengganti harus dari kategori ${item.category}.`, {
                component_id: "Kategori tidak sama."
            });
        }
        componentId = component.id;
    }

    const quantity = checkQuantity(item.category, body.quantity !== undefined ? body.quantity : item.quantity);

    await item.update({ component_id: componentId, quantity });
    return getItem(build.id, item.id);
}

// REQ-37: lepas dari konfigurasi, data katalog tetap
async function remove(buildId, itemId, userId) {
    const build = await buildService.getOwned(buildId, userId);
    const item = await getItem(build.id, itemId);
    await item.destroy();
}

module.exports = { list, add, update, remove };
