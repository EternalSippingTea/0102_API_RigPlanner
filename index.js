require("dotenv").config();

const express = require("express");
const connectDatabase = require("./config/db");
const errorHandler = require("./middleware/errorHandler");

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Cek cepat apakah server hidup (dipakai saat menyambungkan aplikasi Android)
app.get("/health", (req, res) => {
    res.json({ status: "UP", timestamp: new Date().toISOString() });
});

app.use("/api/v1", require("./routes/api"));

// Endpoint yang tidak ada
app.use((req, res) => {
    res.status(404).json({ code: "NOT_FOUND", message: "Endpoint tidak ditemukan." });
});

// Semua galat dari controller/service berakhir di sini
app.use(errorHandler);

const PORT = process.env.PORT || 3000;

connectDatabase()
    .then(() => {
        // 0.0.0.0 agar HP di jaringan Wi-Fi yang sama bisa mengakses laptop
        app.listen(PORT, "0.0.0.0", () => console.log(`Server running on port ${PORT}`));
    })
    .catch(() => process.exit(1));
