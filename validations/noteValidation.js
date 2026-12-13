const { PRIORITIES, isBlank, isPositiveInt, throwIfErrors } = require("./helpers");

// REQ-58
function validateCreateNote(body) {
    const errors = {};
    if (!isPositiveInt(body.build_id)) errors.build_id = "Konfigurasi wajib dipilih.";
    const data = checkFields(body, errors);
    throwIfErrors(errors);
    return { build_id: Number(body.build_id), ...data };
}

// REQ-61: ubah judul, isi, prioritas, dan status selesai
function validateUpdateNote(body) {
    const errors = {};
    const data = checkFields(body, errors);
    if (body.is_done !== undefined && typeof body.is_done !== "boolean") {
        errors.is_done = "Status selesai harus true atau false.";
    }
    throwIfErrors(errors);
    if (body.is_done !== undefined) data.is_done = body.is_done;
    return data;
}

function checkFields(body, errors) {
    const { title, content, priority } = body;

    if (isBlank(title)) errors.title = "Judul wajib diisi.";
    else if (title.trim().length > 100) errors.title = "Judul maksimal 100 karakter.";

    if (!isBlank(content) && String(content).length > 1000) errors.content = "Isi maksimal 1.000 karakter.";

    if (!PRIORITIES.includes(priority)) errors.priority = "Prioritas tidak valid.";

    return {
        title: isBlank(title) ? title : title.trim(),
        content: isBlank(content) ? null : String(content).trim(),
        priority
    };
}

module.exports = { validateCreateNote, validateUpdateNote };
