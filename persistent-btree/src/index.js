const path = require("path");

const PageManager =
    require("./PageManager");

const BTree =
    require("./BTree");

const databasePath =
    path.join(
        __dirname,
        "../data/btree.db"
    );

const pageManager =
    new PageManager(
        databasePath,
        4096
    );

const bTree =
    new BTree(
        pageManager,
        3
    );

console.log(
    "\nInserting data..."
);

bTree.insert(
    10,
    "Apple"
);

bTree.insert(
    20,
    "Banana"
);

bTree.insert(
    5,
    "Orange"
);

bTree.insert(
    6,
    "Mango"
);

bTree.insert(
    12,
    "Grapes"
);

bTree.insert(
    30,
    "Watermelon"
);

bTree.insert(
    7,
    "Pineapple"
);

bTree.insert(
    17,
    "Papaya"
);

bTree.printTree();

console.log(
    "\nSearch Results:"
);

console.log(
    "Key 10:",
    bTree.search(10)
);

console.log(
    "Key 17:",
    bTree.search(17)
);

console.log(
    "Key 100:",
    bTree.search(100)
);

console.log(
    "\nDeleting key 10..."
);

bTree.delete(10);

console.log(
    "Search key 10:",
    bTree.search(10)
);

bTree.printTree();