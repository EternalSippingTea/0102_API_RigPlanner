// NFR-18: minimal 8 kasus uji untuk biaya dan aturan K-01 sampai K-04.
// Jalankan: npm test   (tidak butuh database)

const test = require("node:test");
const assert = require("node:assert");
const { calculateSummary, STATUS } = require("../services/compatibilityService");

const cpuAM5 = { category: "CPU", quantity: 1, component: { price: 3000000, specs: { socket: "AM5", tdp_watt: 120 } } };
const cpuLGA = { category: "CPU", quantity: 1, component: { price: 3000000, specs: { socket: "LGA1700", tdp_watt: 65 } } };
const moboAM5 = { category: "Motherboard", quantity: 1, component: { price: 2000000, specs: { socket: "AM5", ram_type: "DDR5", form_factor: "ATX" } } };
const ramDDR5 = { category: "RAM", quantity: 2, component: { price: 800000, specs: { ram_type: "DDR5", capacity_gb: 16 } } };
const ramDDR4 = { category: "RAM", quantity: 2, component: { price: 500000, specs: { ram_type: "DDR4", capacity_gb: 8 } } };
const gpu = { category: "GPU", quantity: 1, component: { price: 5000000, specs: { tdp_watt: 200, length_mm: 300 } } };
const psu = (watt) => ({ category: "PSU", quantity: 1, component: { price: 1000000, specs: { wattage: watt } } });
const casing = (max) => ({ category: "Case", quantity: 1, component: { price: 700000, specs: { max_gpu_length_mm: max } } });

const rule = (summary, code) => summary.rules.find(r => r.code === code);

test("1. Total biaya = harga x jumlah", () => {
    const s = calculateSummary(20000000, [cpuAM5, ramDDR5]);
    assert.strictEqual(s.total_price, 3000000 + 800000 * 2);
});

test("2. Biaya melebihi anggaran", () => {
    const s = calculateSummary(1000000, [cpuAM5]);
    assert.strictEqual(s.budget_status, "MELEBIHI_ANGGARAN");
    assert.strictEqual(s.difference, -2000000);
});

test("3. Biaya tepat sama dengan anggaran = sesuai", () => {
    const s = calculateSummary(3000000, [cpuAM5]);
    assert.strictEqual(s.budget_status, "SESUAI_ANGGARAN");
});

test("4. K-01 socket cocok", () => {
    assert.strictEqual(rule(calculateSummary(1, [cpuAM5, moboAM5]), "K-01").status, STATUS.COCOK);
});

test("5. K-01 socket tidak cocok -> status keseluruhan ADA_MASALAH", () => {
    const s = calculateSummary(1, [cpuLGA, moboAM5]);
    assert.strictEqual(rule(s, "K-01").status, STATUS.TIDAK_COCOK);
    assert.strictEqual(s.compatibility_status, "ADA_MASALAH");
});

test("6. K-02 tipe RAM tidak cocok", () => {
    assert.strictEqual(rule(calculateSummary(1, [ramDDR4, moboAM5]), "K-02").status, STATUS.TIDAK_COCOK);
});

test("7. K-03 PSU kurang (120 + 200 + 100 = 420 W, PSU 400 W)", () => {
    assert.strictEqual(rule(calculateSummary(1, [cpuAM5, gpu, psu(400)]), "K-03").status, STATUS.TIDAK_COCOK);
});

test("8. K-03 PSU mendekati kebutuhan -> peringatan (420 W, PSU 450 W < 504 W)", () => {
    assert.strictEqual(rule(calculateSummary(1, [cpuAM5, gpu, psu(450)]), "K-03").status, STATUS.PERINGATAN);
});

test("9. K-03 tanpa GPU: TDP GPU dihitung 0 (220 W, PSU 300 W >= 264 W)", () => {
    assert.strictEqual(rule(calculateSummary(1, [cpuAM5, psu(300)]), "K-03").status, STATUS.COCOK);
});

test("10. K-04 GPU terlalu panjang", () => {
    assert.strictEqual(rule(calculateSummary(1, [gpu, casing(250)]), "K-04").status, STATUS.TIDAK_COCOK);
});

test("11. Komponen belum lengkap -> belum dapat diperiksa + menyebutkan yang kurang", () => {
    const r = rule(calculateSummary(1, [cpuAM5]), "K-01");
    assert.strictEqual(r.status, STATUS.BELUM);
    assert.deepStrictEqual(r.missing, ["Motherboard"]);
});

test("12. Build kosong tetap KOMPATIBEL (tidak ada yang Tidak Cocok)", () => {
    const s = calculateSummary(5000000, []);
    assert.strictEqual(s.compatibility_status, "KOMPATIBEL");
    assert.strictEqual(s.total_price, 0);
});
