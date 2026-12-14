const AppError = require("../utils/AppError");

// Semua galat diubah ke format JSON yang sama: { code, message, errors? }
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
    if (err instanceof AppError) {
        const body = { code: err.code, message: err.message };
        if (err.errors) body.errors = err.errors;
        return res.status(err.status).json(body);
    }

    // Body JSON rusak
    if (err.type === "entity.parse.failed") {
        return res.status(400).json({ code: "BAD_REQUEST", message: "Format JSON tidak valid." });
    }

    // Pelanggaran unik / relasi dari database
    if (err.name === "SequelizeUniqueConstraintError") {
        return res.status(409).json({ code: "CONFLICT", message: "Data sudah ada." });
    }
    if (err.name === "SequelizeForeignKeyConstraintError") {
        return res.status(409).json({ code: "CONFLICT", message: "Data masih dipakai oleh data lain." });
    }
    if (err.name === "SequelizeValidationError") {
        return res.status(422).json({ code: "VALIDATION_ERROR", message: "Data yang dikirim tidak valid." });
    }
    // id di URL bukan angka, dsb.
    if (err.name === "SequelizeDatabaseError" && /invalid input syntax/.test(err.message)) {
        return res.status(400).json({ code: "BAD_REQUEST", message: "Parameter tidak valid." });
    }

    // Jangan mencatat body request (bisa berisi password/token, NFR-16)
    console.error(`[${req.method} ${req.path}]`, err.message);
    return res.status(500).json({ code: "SERVER_ERROR", message: "Terjadi galat pada server." });
}

module.exports = errorHandler;
