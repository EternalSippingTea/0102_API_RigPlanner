const AppError = require("../utils/AppError");

const CATEGORIES = ["CPU", "Motherboard", "RAM", "GPU", "Storage", "PSU", "Case", "CPU Cooler"];
const PURPOSES = ["GAMING_KOMPETITIF", "GAMING_AAA", "GAMING_STREAMING", "LAINNYA"];
const PRIORITIES = ["TINGGI", "SEDANG", "RENDAH"];

function isBlank(value) {
    return value === undefined || value === null || String(value).trim() === "";
}

// Bilangan bulat > 0 (menerima angka atau teks angka)
function isPositiveInt(value) {
    const n = Number(value);
    return Number.isInteger(n) && n > 0;
}

// Lempar 422 jika ada galat per kolom
function throwIfErrors(errors) {
    if (Object.keys(errors).length > 0) {
        throw new AppError(422, "VALIDATION_ERROR", "Data yang dikirim tidak valid.", errors);
    }
}

module.exports = { CATEGORIES, PURPOSES, PRIORITIES, isBlank, isPositiveInt, throwIfErrors };
