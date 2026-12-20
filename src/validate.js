const fields = ['title', 'city', 'date', 'capacity'];
const required = ['title', 'city', 'date'];

function isValidDate(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(value + 'T00:00:00.000Z');
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function validate(body, partial = false) {
    const errors = [];
    const data = {};

    for (const field of fields) {
        if (!Object.hasOwn(body, field)) {
            if (!partial && required.includes(field)) errors.push(field + ' is required');
            continue;
        }

        const value = body[field];

        if ((field === 'title' || field === 'city') &&
            (typeof value !== 'string' || value.trim() === '')) {
            errors.push(field + ' must be a non-empty string');
        } else if (field === 'date' && !isValidDate(value)) {
            errors.push('date must be a valid date in YYYY-MM-DD format');
        } else if (field === 'capacity' && (!Number.isInteger(value) || value <= 0)) {
            errors.push('capacity must be a positive integer');
        } else {
            data[field] = value;
        }
    }

    return { errors, data };
}

module.exports = { validate };
