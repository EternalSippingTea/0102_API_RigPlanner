const { CATEGORIES, isBlank, isPositiveInt, throwIfErrors } = require("./helpers");

// Field spesifikasi wajib per kategori (Kamus Data A.5.7).
// "text" = teks bebas, array = pilihan tetap, "number" = angka > 0
const SPEC_FIELDS = {
    "CPU": { socket: "text", tdp_watt: "number" },
    "Motherboard": { socket: "text", ram_type: ["DDR4", "DDR5"], form_factor: ["ATX", "mATX", "ITX"] },
    "RAM": { ram_type: ["DDR4", "DDR5"], capacity_gb: "number" },
    "GPU": { tdp_watt: "number", length_mm: "number" },
    "Storage": { storage_type: ["SSD", "HDD"], capacity_gb: "number" },
    "PSU": { wattage: "number" },
    "Case": { max_gpu_length_mm: "number" },
    "CPU Cooler": {}
};

// Cek dan rapikan specs sesuai kategori. Mengembalikan specs bersih (angka sudah jadi Number).
function checkSpecs(category, specs, errors) {
    const rules = SPEC_FIELDS[category];
    const clean = {};
    const input = specs && typeof specs === "object" ? specs : {};

    for (const [field, rule] of Object.entries(rules)) {
        const value = input[field];
        const key = `specs.${field}`;

        if (isBlank(value)) {
            errors[key] = "Wajib diisi.";
        } else if (rule === "number") {
            if (Number(value) > 0) clean[field] = Number(value);
            else errors[key] = "Harus berupa angka lebih dari 0.";
        } else if (Array.isArray(rule)) {
            if (rule.includes(value)) clean[field] = value;
            else errors[key] = `Harus salah satu dari: ${rule.join(", ")}.`;
        } else {
            clean[field] = String(value).trim();
        }
    }
    return clean;
}

// REQ-18, REQ-19. Mengembalikan data yang siap disimpan.
function validateComponent(body) {
    const { category, name, brand, price, description, specs } = body;
    const errors = {};

    if (!CATEGORIES.includes(category)) errors.category = "Kategori tidak valid.";

    if (isBlank(name)) errors.name = "Nama wajib diisi.";
    else if (name.trim().length > 150) errors.name = "Nama maksimal 150 karakter.";

    if (isBlank(brand)) errors.brand = "Merek wajib diisi.";
    else if (brand.trim().length > 50) errors.brand = "Merek maksimal 50 karakter.";

    if (!isPositiveInt(price)) errors.price = "Harga harus bilangan bulat lebih dari 0.";

    const cleanSpecs = errors.category ? {} : checkSpecs(category, specs, errors);

    throwIfErrors(errors);

    return {
        category,
        name: name.trim(),
        brand: brand.trim(),
        price: Number(price),
        description: isBlank(description) ? null : String(description).trim(),
        specs: cleanSpecs
    };
}

module.exports = { validateComponent };
