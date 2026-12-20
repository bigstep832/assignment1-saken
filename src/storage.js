const fs = require('fs/promises');
const path = require('path');

const filePath = path.join(__dirname, '..', 'data', 'events.json');
let queue = Promise.resolve();

async function writeAll(records) {
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    await fs.writeFile(filePath, JSON.stringify(records, null, 2) + '\n', 'utf8');
}

async function readAll() {
    try {
        return JSON.parse(await fs.readFile(filePath, 'utf8'));
    } catch (error) {
        if (error.code !== 'ENOENT') throw error;
        await writeAll([]);
        return [];
    }
}

function accessData(action) {
    const result = queue.then(action);
    queue = result.catch(() => {});
    return result;
}

module.exports = { readAll, writeAll, accessData };
