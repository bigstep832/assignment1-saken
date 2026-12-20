const { randomUUID } = require('crypto');
const { readAll, writeAll, accessData } = require('./storage');
const { validate } = require('./validate');
const { sendJson, sendError, parseBody } = require('./utils');

function getInfo(req, res) {
    sendJson(res, 200, {
        data: {
            fullName: 'Zhadiger Saken',
            group: '2538',
            variant: 5,
            resource: 'Events',
            endpoints: [
                'GET /',
                'GET /api/events',
                'GET /api/events?city=Astana',
                'GET /api/events/:id',
                'POST /api/events',
                'PUT /api/events/:id',
                'PATCH /api/events/:id',
                'DELETE /api/events/:id'
            ]
        }
    });
}

async function getInput(req, res, partial = false) {
    const body = await parseBody(req);

    if (body === null) {
        sendError(res, 400, 'Invalid JSON or body is not a JSON object');
        return null;
    }

    const { errors, data } = validate(body, partial);

    if (errors.length) {
        sendError(res, 400, 'Validation failed', errors);
        return null;
    }

    return data;
}

function getEvents(req, res, url) {
    return accessData(async () => {
        let records = await readAll();
        const city = url.searchParams.get('city');

        if (city !== null) {
            records = records.filter(record => record.city?.toLowerCase() === city.toLowerCase());
        }

        sendJson(res, 200, { count: records.length, data: records });
    });
}

function getEvent(req, res, id) {
    return accessData(async () => {
        const records = await readAll();
        const record = records.find(event => event.id === id);

        if (!record) return sendError(res, 404, 'Event not found');
        sendJson(res, 200, { data: record });
    });
}

async function createEvent(req, res) {
    const data = await getInput(req, res);
    if (data === null) return;

    return accessData(async () => {
        const records = await readAll();
        const now = new Date().toISOString();
        const record = {
            id: randomUUID(),
            ...data,
            createdAt: now,
            updatedAt: now
        };

        records.push(record);
        await writeAll(records);
        sendJson(res, 201, { data: record }, { Location: '/api/events/' + record.id });
    });
}

function changeEvent(req, res, id, partial) {
    return accessData(async () => {
        const records = await readAll();
        const index = records.findIndex(event => event.id === id);

        if (index === -1) return sendError(res, 404, 'Event not found');

        const data = await getInput(req, res, partial);
        if (data === null) return;

        const old = records[index];
        const record = {
            ...(partial ? old : {}),
            ...data,
            id: old.id,
            createdAt: old.createdAt,
            updatedAt: new Date().toISOString()
        };

        records[index] = record;
        await writeAll(records);
        sendJson(res, 200, { data: record });
    });
}

function replaceEvent(req, res, id) {
    return changeEvent(req, res, id, false);
}

function updateEvent(req, res, id) {
    return changeEvent(req, res, id, true);
}

function deleteEvent(req, res, id) {
    return accessData(async () => {
        const records = await readAll();
        const index = records.findIndex(event => event.id === id);

        if (index === -1) return sendError(res, 404, 'Event not found');

        records.splice(index, 1);
        await writeAll(records);
        sendJson(res, 204);
    });
}

module.exports = { getInfo, getEvents, getEvent, createEvent, replaceEvent, updateEvent, deleteEvent };
