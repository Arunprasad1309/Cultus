const fs = require("fs");
const path = require("path");

class PageManager {
    constructor(filePath, pageSize = 4096) {
        this.filePath = filePath;
        this.pageSize = pageSize;

        const directory = path.dirname(filePath);

        if (!fs.existsSync(directory)) {
            fs.mkdirSync(directory, { recursive: true });
        }

        if (!fs.existsSync(filePath)) {
            fs.writeFileSync(filePath, "");
        }
    }

    allocatePage() {
        const stats = fs.statSync(this.filePath);

        const pageId = Math.floor(stats.size / this.pageSize);

        const emptyPage = Buffer.alloc(this.pageSize);

        fs.appendFileSync(this.filePath, emptyPage);

        return pageId;
    }

    readPage(pageId) {
        const buffer = Buffer.alloc(this.pageSize);

        const fd = fs.openSync(this.filePath, "r");

        fs.readSync(
            fd,
            buffer,
            0,
            this.pageSize,
            pageId * this.pageSize
        );

        fs.closeSync(fd);

        return buffer;
    }

    writePage(pageId, buffer) {
        if (buffer.length !== this.pageSize) {
            throw new Error(
                `Page must be exactly ${this.pageSize} bytes`
            );
        }

        const fd = fs.openSync(this.filePath, "r+");

        fs.writeSync(
            fd,
            buffer,
            0,
            buffer.length,
            pageId * this.pageSize
        );

        fs.closeSync(fd);
    }

    getPageCount() {
        const stats = fs.statSync(this.filePath);

        return Math.floor(stats.size / this.pageSize);
    }
}

module.exports = PageManager;