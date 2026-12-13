const { PURPOSES, isBlank, isPositiveInt, throwIfErrors } = require("./helpers");

// REQ-26, REQ-27 (dipakai untuk tambah dan ubah, REQ-30)
function validateBuild(body) {
    const { name, purpose, budget, description } = body;
    const errors = {};

    if (isBlank(name)) errors.name = "Nama konfigurasi wajib diisi.";
    else if (name.trim().length > 100) errors.name = "Nama maksimal 100 karakter.";

    if (!PURPOSES.includes(purpose)) errors.purpose = "Tujuan tidak valid.";

    if (!isPositiveInt(budget)) errors.budget = "Anggaran harus bilangan bulat lebih dari 0.";

    if (!isBlank(description) && String(description).length > 500) {
        errors.description = "Deskripsi maksimal 500 karakter.";
    }

    throwIfErrors(errors);

    return {
        name: name.trim(),
        purpose,
        budget: Number(budget),
        description: isBlank(description) ? null : String(description).trim()
    };
}

module.exports = { validateBuild };
