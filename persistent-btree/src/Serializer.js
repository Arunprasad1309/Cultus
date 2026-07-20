class Serializer {
    static serialize(node, pageSize) {
        const json = JSON.stringify(node);

        const data = Buffer.from(json);

        if (data.length + 4 > pageSize) {
            throw new Error("Node is too large for this page");
        }

        const buffer = Buffer.alloc(pageSize);

        buffer.writeUInt32BE(data.length, 0);

        data.copy(buffer, 4);

        return buffer;
    }

    static deserialize(buffer) {
        const dataLength = buffer.readUInt32BE(0);

        if (dataLength === 0) {
            return null;
        }

        const json = buffer
            .subarray(4, 4 + dataLength)
            .toString();

        return JSON.parse(json);
    }
}

module.exports = Serializer;