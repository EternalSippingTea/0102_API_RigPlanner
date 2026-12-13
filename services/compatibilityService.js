// Perhitungan biaya dan pemeriksaan kompatibilitas (Fitur 3.5).
// Sengaja TIDAK memakai database: input berupa objek biasa, jadi bisa diuji
// langsung dengan `npm test` (NFR-18, NFR-22).

const STATUS = {
    COCOK: "COCOK",
    TIDAK_COCOK: "TIDAK_COCOK",
    PERINGATAN: "PERINGATAN",
    BELUM: "BELUM_DAPAT_DIPERIKSA"
};

function formatRupiah(n) {
    return "Rp " + Number(n).toLocaleString("id-ID");
}

// Komponen wajib belum lengkap -> "Belum dapat diperiksa" + sebutkan yang kurang (REQ-47)
function notChecked(code, title, missing) {
    return {
        code,
        title,
        status: STATUS.BELUM,
        message: `Belum dapat diperiksa. Komponen yang kurang: ${missing.join(", ")}.`,
        missing
    };
}

function findMissing(parts, required) {
    return required.filter(category => !parts[category]);
}

// K-01: socket CPU == socket motherboard (REQ-43)
function checkK01(parts) {
    const title = "Socket CPU dan Motherboard";
    const missing = findMissing(parts, ["CPU", "Motherboard"]);
    if (missing.length) return notChecked("K-01", title, missing);

    const cpu = parts.CPU.specs.socket;
    const mobo = parts.Motherboard.specs.socket;
    const ok = cpu === mobo;
    return {
        code: "K-01", title, missing: [],
        status: ok ? STATUS.COCOK : STATUS.TIDAK_COCOK,
        message: ok
            ? `Socket CPU (${cpu}) sama dengan socket motherboard.`
            : `Socket CPU (${cpu}) berbeda dengan socket motherboard (${mobo}).`
    };
}

// K-02: tipe RAM == tipe RAM motherboard (REQ-44)
function checkK02(parts) {
    const title = "Tipe RAM dan Motherboard";
    const missing = findMissing(parts, ["RAM", "Motherboard"]);
    if (missing.length) return notChecked("K-02", title, missing);

    const ram = parts.RAM.specs.ram_type;
    const mobo = parts.Motherboard.specs.ram_type;
    const ok = ram === mobo;
    return {
        code: "K-02", title, missing: [],
        status: ok ? STATUS.COCOK : STATUS.TIDAK_COCOK,
        message: ok
            ? `Tipe RAM (${ram}) didukung motherboard.`
            : `Tipe RAM (${ram}) tidak didukung motherboard (${mobo}).`
    };
}

// K-03: kebutuhan daya = TDP CPU + TDP GPU (0 jika belum ada) + 100 W (REQ-45)
function checkK03(parts) {
    const title = "Daya PSU";
    const missing = findMissing(parts, ["CPU", "PSU"]);
    if (missing.length) return notChecked("K-03", title, missing);

    const cpuTdp = Number(parts.CPU.specs.tdp_watt);
    const gpuTdp = parts.GPU ? Number(parts.GPU.specs.tdp_watt) : 0;
    const need = cpuTdp + gpuTdp + 100;
    const psu = Number(parts.PSU.specs.wattage);

    let status;
    let message;
    if (psu < need) {
        status = STATUS.TIDAK_COCOK;
        message = `Daya PSU ${psu} W kurang dari kebutuhan ${need} W.`;
    } else if (psu < need * 1.2) {
        status = STATUS.PERINGATAN;
        message = `Daya PSU ${psu} W mendekati kebutuhan ${need} W (disarankan minimal ${Math.ceil(need * 1.2)} W).`;
    } else {
        status = STATUS.COCOK;
        message = `Daya PSU ${psu} W mencukupi kebutuhan ${need} W.`;
    }
    return { code: "K-03", title, missing: [], status, message, required_watt: need };
}

// K-04: panjang GPU <= batas casing (REQ-46)
function checkK04(parts) {
    const title = "Panjang GPU dan Casing";
    const missing = findMissing(parts, ["GPU", "Case"]);
    if (missing.length) return notChecked("K-04", title, missing);

    const gpu = Number(parts.GPU.specs.length_mm);
    const max = Number(parts.Case.specs.max_gpu_length_mm);
    const ok = gpu <= max;
    return {
        code: "K-04", title, missing: [],
        status: ok ? STATUS.COCOK : STATUS.TIDAK_COCOK,
        message: ok
            ? `Panjang GPU ${gpu} mm muat di casing (maks ${max} mm).`
            : `Panjang GPU ${gpu} mm melebihi batas casing ${max} mm.`
    };
}

/**
 * @param {number} budget anggaran konfigurasi
 * @param {Array<{category, quantity, component: {price, specs}}>} items komponen terpasang
 */
function calculateSummary(budget, items) {
    // Biaya (REQ-41, REQ-42)
    const totalPrice = items.reduce((sum, item) => sum + Number(item.component.price) * item.quantity, 0);
    const difference = Number(budget) - totalPrice;
    const withinBudget = difference >= 0;

    // Kelompokkan komponen per kategori supaya mudah dicek
    const parts = {};
    for (const item of items) {
        parts[item.category] = { ...item.component, specs: item.component.specs || {} };
    }

    const rules = [checkK01(parts), checkK02(parts), checkK03(parts), checkK04(parts)];
    const hasProblem = rules.some(rule => rule.status === STATUS.TIDAK_COCOK);

    return {
        budget: Number(budget),
        total_price: totalPrice,
        difference,
        budget_status: withinBudget ? "SESUAI_ANGGARAN" : "MELEBIHI_ANGGARAN",
        budget_message: withinBudget
            ? `Sesuai anggaran. Sisa ${formatRupiah(difference)}.`
            : `Melebihi anggaran sebesar ${formatRupiah(-difference)}.`,
        item_count: items.length,
        compatibility_status: hasProblem ? "ADA_MASALAH" : "KOMPATIBEL",
        rules,
        disclaimer: "Harga bersifat perkiraan dan pemeriksaan hanya mencakup 4 aturan (K-01 sampai K-04). Periksa spesifikasi resmi sebelum membeli."
    };
}

module.exports = { calculateSummary, STATUS };
