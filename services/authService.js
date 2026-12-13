const crypto = require("crypto");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const db = require("../models");
const AppError = require("../utils/AppError");

const User = db.User;

// Refresh token di-hash dengan SHA-256, bukan bcrypt: bcrypt hanya membaca
// 72 byte pertama, sedangkan awal JWT milik user yang sama hampir selalu identik.
function hashToken(token) {
    return crypto.createHash("sha256").update(token).digest("hex");
}

function toPublicUser(user) {
    return { id: user.id, name: user.name, email: user.email, role: user.role };
}

// REQ-06, REQ-07: buat access + refresh token, simpan hash refresh token
async function issueTokens(user) {
    const payload = { id: user.id, role: user.role };

    const accessToken = jwt.sign(payload, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || "15m"
    });
    // jwtid acak: tanpa ini, dua token yang dibuat pada detik yang sama akan identik
    const refreshToken = jwt.sign(payload, process.env.JWT_REFRESH_SECRET, {
        expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || "7d",
        jwtid: crypto.randomUUID()
    });

    // Satu user = satu sesi aktif (Kamus Data A.5.1)
    await user.update({ refresh_token_hash: hashToken(refreshToken) });

    return { accessToken, refreshToken };
}

// REQ-01, REQ-03
async function register({ name, email, password }) {
    const normalizedEmail = email.trim().toLowerCase();

    const existing = await User.findOne({ where: { email: normalizedEmail } });
    if (existing) {
        throw new AppError(409, "EMAIL_TAKEN", "Email sudah terdaftar.", { email: "Email sudah terdaftar." });
    }

    const user = await User.create({
        name: name.trim(),
        email: normalizedEmail,
        password_hash: await bcrypt.hash(password, 10),
        role: "USER"
    });

    return toPublicUser(user);
}

// REQ-04, REQ-05
async function login({ email, password }) {
    const user = await User.findOne({ where: { email: email.trim().toLowerCase() } });

    const valid = user && await bcrypt.compare(password, user.password_hash);
    if (!valid) {
        throw new AppError(401, "INVALID_CREDENTIALS", "Email atau password salah.");
    }

    const tokens = await issueTokens(user);
    return { ...tokens, user: toPublicUser(user) };
}

// REQ-09: tukar refresh token dengan pasangan token baru
async function refresh(refreshToken) {
    const invalid = new AppError(401, "INVALID_REFRESH_TOKEN", "Sesi berakhir. Silakan login kembali.");

    let decoded;
    try {
        decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    } catch (err) {
        throw invalid;
    }

    const user = await User.findByPk(decoded.id);
    if (!user || user.refresh_token_hash !== hashToken(refreshToken)) {
        throw invalid;
    }

    const tokens = await issueTokens(user);
    return { ...tokens, user: toPublicUser(user) };
}

// REQ-12: cabut refresh token di server
async function logout(userId) {
    await User.update({ refresh_token_hash: null }, { where: { id: userId } });
}

async function getProfile(userId) {
    const user = await User.findByPk(userId);
    if (!user) throw new AppError(404, "NOT_FOUND", "Pengguna tidak ditemukan.");
    return toPublicUser(user);
}

module.exports = { register, login, refresh, logout, getProfile };
