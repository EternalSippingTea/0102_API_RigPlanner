const { isPositiveInt, throwIfErrors } = require("./helpers");

const MULTI_QTY_CATEGORIES = ["RAM", "Storage"];

// REQ-34: jumlah 1-4 untuk RAM dan Storage, kategori lain harus 1
function checkQuantity(category, quantity) {
    const qty = quantity === undefined ? 1 : Number(quantity);
    const errors = {};

    if (!Number.isInteger(qty) || qty < 1) {
        errors.quantity = "Jumlah harus bilangan bulat minimal 1.";
    } else if (MULTI_QTY_CATEGORIES.includes(category) && qty > 4) {
        errors.quantity = "Jumlah untuk RAM dan Storage maksimal 4.";
    } else if (!MULTI_QTY_CATEGORIES.includes(category) && qty !== 1) {
        errors.quantity = `Jumlah untuk ${category} harus 1.`;
    }

    throwIfErrors(errors);
    return qty;
}

function validateAddItem(body) {
    const errors = {};
    if (!isPositiveInt(body.component_id)) errors.component_id = "Komponen wajib dipilih.";
    throwIfErrors(errors);
}

function validateUpdateItem(body) {
    const errors = {};
    if (body.component_id !== undefined && !isPositiveInt(body.component_id)) {
        errors.component_id = "Komponen tidak valid.";
    }
    if (body.component_id === undefined && body.quantity === undefined) {
        errors.quantity = "Tidak ada data yang diubah.";
    }
    throwIfErrors(errors);
}

module.exports = { checkQuantity, validateAddItem, validateUpdateItem };
