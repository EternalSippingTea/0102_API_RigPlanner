'use strict';

// REQ-17: komponen bawaan (user_id = null), minimal 3 per kategori.
// Socket (AM4, AM5, LGA1700) dan tipe RAM (DDR4, DDR5) sengaja dibuat bervariasi
// supaya pemeriksaan kompatibilitas bisa didemonstrasikan.
// Harga bersifat perkiraan (Rupiah).

const components = [
    // CPU: socket, tdp_watt
    { category: 'CPU', name: 'Ryzen 5 5600', brand: 'AMD', price: 1850000, specs: { socket: 'AM4', tdp_watt: 65 } },
    { category: 'CPU', name: 'Ryzen 7 7800X3D', brand: 'AMD', price: 6500000, specs: { socket: 'AM5', tdp_watt: 120 } },
    { category: 'CPU', name: 'Core i5-13400F', brand: 'Intel', price: 3100000, specs: { socket: 'LGA1700', tdp_watt: 65 } },
    { category: 'CPU', name: 'Core i7-14700K', brand: 'Intel', price: 6900000, specs: { socket: 'LGA1700', tdp_watt: 125 } },

    // Motherboard: socket, ram_type, form_factor
    { category: 'Motherboard', name: 'B550M DS3H', brand: 'Gigabyte', price: 1500000, specs: { socket: 'AM4', ram_type: 'DDR4', form_factor: 'mATX' } },
    { category: 'Motherboard', name: 'B650 Tomahawk WiFi', brand: 'MSI', price: 3600000, specs: { socket: 'AM5', ram_type: 'DDR5', form_factor: 'ATX' } },
    { category: 'Motherboard', name: 'PRIME B760M-A D4', brand: 'ASUS', price: 1950000, specs: { socket: 'LGA1700', ram_type: 'DDR4', form_factor: 'mATX' } },
    { category: 'Motherboard', name: 'B760I Aorus Pro DDR5', brand: 'Gigabyte', price: 3300000, specs: { socket: 'LGA1700', ram_type: 'DDR5', form_factor: 'ITX' } },

    // RAM: ram_type, capacity_gb (per keping)
    { category: 'RAM', name: 'Fury Beast 8GB 3200', brand: 'Kingston', price: 350000, specs: { ram_type: 'DDR4', capacity_gb: 8 } },
    { category: 'RAM', name: 'Vengeance LPX 16GB 3200', brand: 'Corsair', price: 650000, specs: { ram_type: 'DDR4', capacity_gb: 16 } },
    { category: 'RAM', name: 'Ripjaws S5 16GB 6000', brand: 'G.Skill', price: 900000, specs: { ram_type: 'DDR5', capacity_gb: 16 } },
    { category: 'RAM', name: 'Fury Beast 32GB 5600', brand: 'Kingston', price: 1650000, specs: { ram_type: 'DDR5', capacity_gb: 32 } },

    // GPU: tdp_watt, length_mm
    { category: 'GPU', name: 'GeForce RTX 4060 Ventus 2X', brand: 'MSI', price: 4800000, specs: { tdp_watt: 115, length_mm: 199 } },
    { category: 'GPU', name: 'Radeon RX 7700 XT Pulse', brand: 'Sapphire', price: 7200000, specs: { tdp_watt: 245, length_mm: 280 } },
    { category: 'GPU', name: 'GeForce RTX 4070 Super Dual', brand: 'ASUS', price: 10500000, specs: { tdp_watt: 220, length_mm: 267 } },
    { category: 'GPU', name: 'GeForce RTX 4080 Super Gaming OC', brand: 'Gigabyte', price: 18500000, specs: { tdp_watt: 320, length_mm: 342 } },

    // Storage: storage_type, capacity_gb
    { category: 'Storage', name: 'NV2 500GB NVMe', brand: 'Kingston', price: 550000, specs: { storage_type: 'SSD', capacity_gb: 500 } },
    { category: 'Storage', name: '990 EVO 1TB NVMe', brand: 'Samsung', price: 1300000, specs: { storage_type: 'SSD', capacity_gb: 1000 } },
    { category: 'Storage', name: 'Barracuda 2TB 7200RPM', brand: 'Seagate', price: 900000, specs: { storage_type: 'HDD', capacity_gb: 2000 } },

    // PSU: wattage
    { category: 'PSU', name: 'MWE 450 Bronze V2', brand: 'Cooler Master', price: 650000, specs: { wattage: 450 } },
    { category: 'PSU', name: 'RM650e', brand: 'Corsair', price: 1450000, specs: { wattage: 650 } },
    { category: 'PSU', name: 'Focus GX-850', brand: 'Seasonic', price: 2100000, specs: { wattage: 850 } },

    // Case: max_gpu_length_mm
    { category: 'Case', name: 'Q300L', brand: 'Cooler Master', price: 650000, specs: { max_gpu_length_mm: 360 } },
    { category: 'Case', name: 'NR200P', brand: 'Cooler Master', price: 1500000, specs: { max_gpu_length_mm: 330 } },
    { category: 'Case', name: 'H5 Flow', brand: 'NZXT', price: 1400000, specs: { max_gpu_length_mm: 365 } },
    { category: 'Case', name: 'Mini Case M1', brand: 'Generic', price: 350000, specs: { max_gpu_length_mm: 240 } },

    // CPU Cooler: tidak ada field spesifikasi wajib
    { category: 'CPU Cooler', name: 'AK400', brand: 'DeepCool', price: 400000, specs: {} },
    { category: 'CPU Cooler', name: 'Peerless Assassin 120 SE', brand: 'Thermalright', price: 550000, specs: {} },
    { category: 'CPU Cooler', name: 'Liquid Freezer III 240', brand: 'Arctic', price: 1350000, specs: {} }
];

module.exports = {
    async up(queryInterface) {
        const now = new Date();
        await queryInterface.bulkInsert('components', components.map(c => ({
            ...c,
            specs: JSON.stringify(c.specs),
            description: null,
            user_id: null,
            is_custom: false,
            created_at: now,
            updated_at: now
        })));
    },

    async down(queryInterface) {
        await queryInterface.bulkDelete('components', { is_custom: false });
    }
};
