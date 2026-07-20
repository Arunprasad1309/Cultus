const assert = require("assert");

const path = require("path");

const fs = require("fs");

const PageManager =
    require("../src/PageManager");

const BTree =
    require("../src/BTree");

const databasePath =
    path.join(
        __dirname,
        "../data/test.db"
    );

if (
    fs.existsSync(databasePath)
) {
    fs.unlinkSync(databasePath);
}

if (
    fs.existsSync(databasePath + ".root")
) {
    fs.unlinkSync(databasePath + ".root");
}

const pageManager =
    new PageManager(
        databasePath,
        4096
    );

const tree =
    new BTree(
        pageManager,
        3
    );

tree.insert(
    10,
    "Apple"
);

tree.insert(
    20,
    "Banana"
);

tree.insert(
    5,
    "Orange"
);

assert.strictEqual(
    tree.search(10),
    "Apple"
);

assert.strictEqual(
    tree.search(20),
    "Banana"
);

assert.strictEqual(
    tree.search(100),
    null
);

tree.delete(10);

assert.strictEqual(
    tree.search(10),
    null
);

console.log(
    "All tests passed successfully!"
);