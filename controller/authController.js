const authService = require("../services/authService");
const { validateRegister, validateLogin, validateRefresh } = require("../validations/authValidation");

// POST /auth/register
async function register(req, res) {
    validateRegister(req.body);
    const user = await authService.register(req.body);
    res.status(201).json({ message: "Registrasi berhasil.", data: user });
}

// POST /auth/login
async function login(req, res) {
    validateLogin(req.body);
    const result = await authService.login(req.body);
    res.json({ message: "Login berhasil.", data: result });
}

// POST /auth/refresh
async function refresh(req, res) {
    validateRefresh(req.body);
    const result = await authService.refresh(req.body.refreshToken);
    res.json({ message: "Token updated.", data: result });
}

// POST /auth/logout
async function logout(req, res) {
    await authService.logout(req.user.id);
    res.json({ message: "Logout berhasil." });
}

// GET /auth/me
async function me(req, res) {
    const user = await authService.getProfile(req.user.id);
    res.json({ data: user });
}

module.exports = { register, login, refresh, logout, me };
