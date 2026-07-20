class BTreeNode {
    constructor(isLeaf = true) {
        this.isLeaf = isLeaf;

        this.keys = [];

        this.values = [];

        this.children = [];
    }
}

module.exports = BTreeNode;