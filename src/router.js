const handlers = require('./handlers');
const { sendError } = require('./utils');

function methodNotAllowed(res, methods) {
    sendError(res, 405, 'Method not allowed', undefined, { Allow: methods.join(', ') });
}

async function route(req, res) {
    const url = new URL(req.url, 'http://localhost');
    const method = req.method;
    const path = url.pathname;

    if (path === '/') {
        if (method === 'GET') return handlers.getInfo(req, res);
        return methodNotAllowed(res, ['GET']);
    }

    if (path === '/api/events') {
        if (method === 'GET') return handlers.getEvents(req, res, url);
        if (method === 'POST') return handlers.createEvent(req, res);
        return methodNotAllowed(res, ['GET', 'POST']);
    }

    const match = path.match(/^\/api\/events\/([^/]+)$/);

    if (match) {
        const id = match[1];
        if (method === 'GET') return handlers.getEvent(req, res, id);
        if (method === 'PUT') return handlers.replaceEvent(req, res, id);
        if (method === 'PATCH') return handlers.updateEvent(req, res, id);
        if (method === 'DELETE') return handlers.deleteEvent(req, res, id);
        return methodNotAllowed(res, ['GET', 'PUT', 'PATCH', 'DELETE']);
    }

    sendError(res, 404, 'Route not found');
}

module.exports = route;
