const { Op } = require("sequelize");
const db = require("../models");
const AppError = require("../utils/AppError");

const { Component, BuildItem, WishlistItem } = db;

const PAGE_SIZE = 20; // REQ-20

// Komponen yang boleh dilihat user: semua bawaan + kustom milik sendiri
function visibleTo(userId) {
    return { [Op.or]: [{ user_id: null }, { user_id: userId }] };
}

// REQ-20, REQ-24: daftar + pencarian + filter + urutan harga + pagination
async function list(userId, query) {
    const { q, category, type, sort } = query;
    const page = Math.max(parseInt(query.page, 10) || 1, 1);

    const where = { [Op.and]: [visibleTo(userId)] };

    if (q && q.trim()) {
        const keyword = `%${q.trim()}%`;
        where[Op.and].push({ [Op.or]: [{ name: { [Op.iLike]: keyword } }, { brand: { [Op.iLike]: keyword } }] });
    }
    if (category) where[Op.and].push({ category });
    if (type === "builtin") where[Op.and].push({ is_custom: false });
    if (type === "custom") where[Op.and].push({ is_custom: true });

    let order = [["category", "ASC"], ["name", "ASC"]];
    if (sort === "price_asc") order = [["price", "ASC"]];
    if (sort === "price_desc") order = [["price", "DESC"]];

    const { rows, count } = await Component.findAndCountAll({
        where,
        order,
        limit: PAGE_SIZE,
        offset: (page - 1) * PAGE_SIZE
    });

    return {
        items: rows,
        pagination: {
            page,
            page_size: PAGE_SIZE,
            total_items: count,
            total_pages: Math.ceil(count / PAGE_SIZE)
        }
    };
}

// Ambil komponen yang boleh DIBACA user (REQ-25: kustom milik orang lain -> 403)
async function getAccessible(id, userId) {
    const component = await Component.findByPk(id);
    if (!component) throw new AppError(404, "NOT_FOUND", "Komponen tidak ditemukan.");
    if (component.is_custom && component.user_id !== userId) {
        throw new AppError(403, "FORBIDDEN", "Anda tidak berhak mengakses komponen ini.");
    }
    return component;
}

// Ambil komponen yang boleh DIUBAH/DIHAPUS user (hanya kustom milik sendiri)
async function getOwned(id, userId) {
    const component = await getAccessible(id, userId);
    if (!component.is_custom) {
        throw new AppError(403, "FORBIDDEN", "Komponen bawaan tidak dapat diubah atau dihapus.");
    }
    return component;
}

// Dipakai pada konfigurasi atau wishlist?
async function isInUse(componentId) {
    const [inBuilds, inWishlist] = await Promise.all([
        BuildItem.count({ where: { component_id: componentId } }),
        WishlistItem.count({ where: { component_id: componentId } })
    ]);
    return inBuilds > 0 || inWishlist > 0;
}

// Kombinasi (user, nama, merek) harus unik (REQ-19)
async function ensureUnique(userId, name, brand, exceptId) {
    const where = {
        user_id: userId,
        name: { [Op.iLike]: name },
        brand: { [Op.iLike]: brand }
    };
    if (exceptId) where.id = { [Op.ne]: exceptId };

    if (await Component.count({ where })) {
        throw new AppError(409, "DUPLICATE_COMPONENT", "Komponen dengan nama dan merek ini sudah ada.", {
            name: "Kombinasi nama dan merek sudah dipakai."
        });
    }
}

// REQ-18
async function create(userId, data) {
    await ensureUnique(userId, data.name, data.brand);
    return Component.create({ ...data, user_id: userId, is_custom: true });
}

// REQ-22
async function update(id, userId, data) {
    const component = await getOwned(id, userId);

    if (data.category !== component.category && await isInUse(component.id)) {
        throw new AppError(409, "COMPONENT_IN_USE", "Kategori tidak dapat diubah karena komponen sudah dipakai pada konfigurasi atau wishlist.", {
            category: "Komponen sudah dipakai."
        });
    }

    await ensureUnique(userId, data.name, data.brand, component.id);
    return component.update(data);
}

// REQ-23
async function remove(id, userId) {
    const component = await getOwned(id, userId);

    if (await isInUse(component.id)) {
        throw new AppError(409, "COMPONENT_IN_USE", "Komponen tidak dapat dihapus karena masih dipakai pada konfigurasi atau wishlist.");
    }

    await component.destroy();
}

module.exports = { list, getAccessible, create, update, remove };
