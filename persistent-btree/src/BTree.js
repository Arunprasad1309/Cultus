const BTreeNode = require("./BTreeNode");
const Serializer = require("./Serializer");

class BTree {

    constructor(pageManager, order = 3) {
        this.pageManager = pageManager;
        this.order = order;

        this.rootPageId = this.loadRoot();

        if (this.rootPageId === null) {
            const root = new BTreeNode(true);

            this.rootPageId = this.saveNode(root);

            this.saveRoot(this.rootPageId);
        }
    }

    saveNode(node) {
        const pageId = this.pageManager.allocatePage();

        const buffer = Serializer.serialize(
            node,
            this.pageManager.pageSize
        );

        this.pageManager.writePage(pageId, buffer);

        return pageId;
    }

    readNode(pageId) {
        const buffer = this.pageManager.readPage(pageId);

        return Serializer.deserialize(buffer);
    }

    saveRoot(pageId) {
        const rootFile = this.pageManager.filePath + ".root";

        require("fs").writeFileSync(
            rootFile,
            String(pageId)
        );
    }

    loadRoot() {
        const fs = require("fs");

        const rootFile = this.pageManager.filePath + ".root";

        if (!fs.existsSync(rootFile)) {
            return null;
        }

        return Number(
            fs.readFileSync(rootFile, "utf8")
        );
    }

    search(key) {
        return this.searchNode(
            this.rootPageId,
            key
        );
    }

    searchNode(pageId, key) {
        const node = this.readNode(pageId);

        let index = 0;

        while (
            index < node.keys.length &&
            key > node.keys[index]
        ) {
            index++;
        }

        if (
            index < node.keys.length &&
            key === node.keys[index]
        ) {
            return node.values[index];
        }

        if (node.isLeaf) {
            return null;
        }

        return this.searchNode(
            node.children[index],
            key
        );
    }

    insert(key, value) {
        const root = this.readNode(this.rootPageId);

        if (root.keys.length === this.order - 1) {

            const newRoot = new BTreeNode(false);

            const newRootPageId =
                this.saveNode(newRoot);

            newRoot.children.push(
                this.rootPageId
            );

            this.splitChild(
                newRoot,
                0
            );

            this.insertNonFull(
                newRoot,
                key,
                value
            );

            const updatedRootPageId =
                this.saveNode(newRoot);

            this.saveRoot(updatedRootPageId);

            this.rootPageId = updatedRootPageId;

        } else {

            this.insertNonFull(
                root,
                key,
                value
            );

            const newRootPageId =
                this.saveNode(root);

            this.saveRoot(newRootPageId);

            this.rootPageId = newRootPageId;
        }
    }

    insertNonFull(node, key, value) {

        let index =
            node.keys.length - 1;

        if (node.isLeaf) {

            while (
                index >= 0 &&
                key < node.keys[index]
            ) {
                index--;
            }

            node.keys.splice(
                index + 1,
                0,
                key
            );

            node.values.splice(
                index + 1,
                0,
                value
            );

        } else {

            while (
                index >= 0 &&
                key < node.keys[index]
            ) {
                index--;
            }

            index++;

            const child =
                this.readNode(
                    node.children[index]
                );

            if (
                child.keys.length ===
                this.order - 1
            ) {

                this.splitChild(
                    node,
                    index
                );

                if (
                    key >
                    node.keys[index]
                ) {
                    index++;
                }
            }

            const childNode =
                this.readNode(
                    node.children[index]
                );

            this.insertNonFull(
                childNode,
                key,
                value
            );

            const childPageId =
                this.saveNode(childNode);

            node.children[index] =
                childPageId;
        }
    }

    splitChild(parent, childIndex) {

        const fullChild =
            this.readNode(
                parent.children[childIndex]
            );

        const newChild =
            new BTreeNode(
                fullChild.isLeaf
            );

        const middleIndex =
            Math.floor(
                fullChild.keys.length / 2
            );

        const middleKey =
            fullChild.keys[middleIndex];

        const middleValue =
            fullChild.values[middleIndex];

        newChild.keys =
            fullChild.keys.splice(
                middleIndex + 1
            );

        newChild.values =
            fullChild.values.splice(
                middleIndex + 1
            );

        fullChild.keys.splice(
            middleIndex
        );

        fullChild.values.splice(
            middleIndex
        );

        if (!fullChild.isLeaf) {

            newChild.children =
                fullChild.children.splice(
                    middleIndex + 1
                );
        }

        const leftPageId =
            this.saveNode(fullChild);

        const rightPageId =
            this.saveNode(newChild);

        parent.keys.splice(
            childIndex,
            0,
            middleKey
        );

        parent.values.splice(
            childIndex,
            0,
            middleValue
        );

        parent.children.splice(
            childIndex,
            1,
            leftPageId,
            rightPageId
        );
    }

    delete(key) {

        const root =
            this.readNode(
                this.rootPageId
            );

        this.deleteFromNode(
            root,
            key
        );

        const newRootPageId =
            this.saveNode(root);

        this.saveRoot(
            newRootPageId
        );

        this.rootPageId =
            newRootPageId;
    }

    deleteFromNode(node, key) {

        let index = 0;

        while (
            index < node.keys.length &&
            key > node.keys[index]
        ) {
            index++;
        }

        if (
            index < node.keys.length &&
            node.keys[index] === key
        ) {

            if (node.isLeaf) {

                node.keys.splice(
                    index,
                    1
                );

                node.values.splice(
                    index,
                    1
                );

                return true;
            }

            return false;
        }

        if (node.isLeaf) {
            return false;
        }

        const child =
            this.readNode(
                node.children[index]
            );

        const deleted =
            this.deleteFromNode(
                child,
                key
            );

        if (deleted) {

            const newChildPageId =
                this.saveNode(child);

            node.children[index] =
                newChildPageId;
        }

        return deleted;
    }

    printTree() {

        console.log(
            "\nB-Tree Structure:"
        );

        this.printNode(
            this.rootPageId,
            0
        );
    }

    printNode(pageId, level) {

        const node =
            this.readNode(pageId);

        console.log(
            "  ".repeat(level),
            node.keys
        );

        if (!node.isLeaf) {

            for (
                const childPageId
                of node.children
            ) {

                this.printNode(
                    childPageId,
                    level + 1
                );
            }
        }
    }
}

module.exports = BTree;