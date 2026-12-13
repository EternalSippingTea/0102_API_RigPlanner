const jwt = require("jsonwebtoken");

// REQ-13: wajib Authorization: Bearer <access token>
const authMiddleware = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            code: "UNAUTHORIZED",
            message: "Token tidak ditemukan. Silakan login."
        });
    }

    const token = authHeader.split(" ")[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = { id: decoded.id };
        next();
    } catch (error) {
        // Aplikasi memakai kode ini untuk tahu kapan harus memanggil /auth/refresh (REQ-09)
        const expired = error.name === "TokenExpiredError";
        return res.status(401).json({
            code: expired ? "TOKEN_EXPIRED" : "INVALID_TOKEN",
            message: expired ? "Sesi kedaluwarsa." : "Token tidak valid."
        });
    }
};

module.exports = authMiddleware;
