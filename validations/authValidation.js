const { isBlank, throwIfErrors } = require("./helpers");

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// REQ-02
function validateRegister(body) {
    const { name, email, password, confirmPassword } = body;
    const errors = {};

    if (isBlank(name)) errors.name = "Nama wajib diisi.";
    else if (name.trim().length > 100) errors.name = "Nama maksimal 100 karakter.";

    if (isBlank(email)) errors.email = "Email wajib diisi.";
    else if (!EMAIL_REGEX.test(email) || email.length > 150) errors.email = "Format email tidak valid.";

    if (isBlank(password)) errors.password = "Password wajib diisi.";
    else if (password.length < 8 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
        errors.password = "Password minimal 8 karakter dan mengandung huruf serta angka.";
    }

    if (confirmPassword !== password) errors.confirmPassword = "Konfirmasi password tidak sama.";

    throwIfErrors(errors);
}

function validateLogin(body) {
    const errors = {};
    if (isBlank(body.email)) errors.email = "Email wajib diisi.";
    if (isBlank(body.password)) errors.password = "Password wajib diisi.";
    throwIfErrors(errors);
}

function validateRefresh(body) {
    const errors = {};
    if (isBlank(body.refreshToken)) errors.refreshToken = "Refresh token wajib diisi.";
    throwIfErrors(errors);
}

module.exports = { validateRegister, validateLogin, validateRefresh };
