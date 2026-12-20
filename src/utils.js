function sendJson(res, status, payload, headers = {}) {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', ...headers });
    res.end(status === 204 ? undefined : JSON.stringify(payload));
}

function sendError(res, status, message, details, headers = {}) {
    const error = { status, message };
    if (details) error.details = details;
    sendJson(res, status, { error }, headers);
}

async function parseBody(req) {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);

    try {
        const data = JSON.parse(Buffer.concat(chunks).toString('utf8'));
        if (data === null || Array.isArray(data) || typeof data !== 'object') return null;
        return data;
    } catch {
        return null;
    }
}

module.exports = { sendJson, sendError, parseBody };
