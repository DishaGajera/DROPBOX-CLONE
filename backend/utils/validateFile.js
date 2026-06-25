const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'application/pdf', 'text/plain'];
const MAX_SIZE_BYTES = 5 * 1024 * 1024;

const path = require('path');

function validateFile(file) {
    if (!ALLOWED_TYPES.includes(file.mimetype)) {
        return { valid: false, error: `File type ${file.mimetype} is not allowed` };
    }
    if (file.size > MAX_SIZE_BYTES) {
        return { valid: false, error: 'File exceeds 5MB limit' };
    }
    return { valid: true };
}

function generateAvailableName(desiredName, existingNames) {
    if (!existingNames.includes(desiredName)) {
        return desiredName;
    }

    const ext = path.extname(desiredName);
    const base = desiredName.slice(0, desiredName.length - ext.length);

    let counter = 1;
    let candidate;
    do {
        candidate = `${base}(${counter})${ext}`;
        counter++;
    } while (existingNames.includes(candidate));

    return candidate;
}

module.exports = { validateFile, ALLOWED_TYPES, MAX_SIZE_BYTES, generateAvailableName };

