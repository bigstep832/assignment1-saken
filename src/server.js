const http = require('http');
const route = require('./router');
const { readAll } = require('./storage');
const { sendError } = require('./utils');

const port = process.env.PORT || 3000;

const server = http.createServer(async (req, res) => {
    const start = Date.now();

    res.on('finish', () => {
        console.log('[' + new Date(start).toISOString() + '] ' +
            req.method + ' ' + req.url + ' ' + res.statusCode +
            ' - ' + (Date.now() - start) + 'ms');
    });

    try {
        await route(req, res);
    } catch (error) {
        console.error(error.message);
        if (!res.headersSent) sendError(res, 500, 'Internal server error');
        else res.end();
    }
});

async function start() {
    try {
        await readAll();
    } catch (error) {
        console.error(error.message);
    }

    server.listen(port, () => {
        console.log('Server running on http://localhost:' + port);
    });
}

start();

