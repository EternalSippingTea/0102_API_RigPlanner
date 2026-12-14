// Galat yang sengaja dilempar oleh service/validation.
// errorHandler mengubahnya menjadi respons JSON: { code, message, errors? }
class AppError extends Error {
    constructor(status, code, message, errors) {
        super(message);
        this.status = status;
        this.code = code;
        this.errors = errors;
    }
}

module.exports = AppError;
