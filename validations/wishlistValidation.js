const { PRIORITIES, isBlank, isPositiveInt, throwIfErrors } = require("./helpers");

// REQ-51, REQ-52
function validateCreateWishlist(body) {
    const errors = {};
    if (!isPositiveInt(body.component_id)) errors.component_id = "Komponen wajib dipilih.";
    const data = checkFields(body, errors);
    throwIfErrors(errors);
    return { component_id: Number(body.component_id), ...data };
}

// REQ-55: hanya target harga, prioritas, dan catatan yang boleh diubah
function validateUpdateWishlist(body) {
    const errors = {};
    const data = checkFields(body, errors);
    throwIfErrors(errors);
    return data;
}

function checkFields(body, errors) {
    const { target_price, priority, notes } = body;

    if (!isPositiveInt(target_price)) errors.target_price = "Target harga harus bilangan bulat lebih dari 0.";
    if (!PRIORITIES.includes(priority)) errors.priority = "Prioritas tidak valid.";
    if (!isBlank(notes) && String(notes).length > 500) errors.notes = "Catatan maksimal 500 karakter.";

    return {
        target_price: Number(target_price),
        priority,
        notes: isBlank(notes) ? null : String(notes).trim()
    };
}

module.exports = { validateCreateWishlist, validateUpdateWishlist };
