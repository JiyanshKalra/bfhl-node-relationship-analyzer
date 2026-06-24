const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

const PROFILE = {
  user_id: "jiyanshkalra_15122004",
  email_id: "jiyansh0786.be23@chitkara.edu.in",
  college_roll_number: "2310990786"
};

function addNodeOnce(order, seen, node) {
  if (!seen.has(node)) {
    seen.add(node);
    order.push(node);
  }
}

function detectCycle(nodes, childrenMap) {
  const color = new Map();

  function dfs(node) {
    if (color.get(node) === 1) return true;
    if (color.get(node) === 2) return false;

    color.set(node, 1);

    const children = childrenMap.get(node) || [];
    for (const child of children) {
      if (nodes.has(child) && dfs(child)) {
        return true;
      }
    }

    color.set(node, 2);
    return false;
  }

  for (const node of nodes) {
    if (!color.has(node)) {
      if (dfs(node)) return true;
    }
  }

  return false;
}

function buildNestedTree(root, childrenMap) {
  const result = {};
  const children = childrenMap.get(root) || [];

  for (const child of children) {
    result[child] = buildNestedTree(child, childrenMap);
  }

  return result;
}

function calculateDepth(root, childrenMap) {
  const children = childrenMap.get(root) || [];

  if (children.length === 0) {
    return 1;
  }

  let bestChildDepth = 0;

  for (const child of children) {
    bestChildDepth = Math.max(bestChildDepth, calculateDepth(child, childrenMap));
  }

  return 1 + bestChildDepth;
}

function processHierarchy(data) {
  const invalid_entries = [];
  const duplicate_edges = [];

  const seenEdges = new Set();
  const reportedDuplicates = new Set();

  const usedEdges = [];
  const childParent = new Map();

  const nodeOrder = [];
  const seenNodes = new Set();

  for (const value of data) {
    const entry = String(value ?? "").trim();

    if (!/^[A-Z]->[A-Z]$/.test(entry)) {
      invalid_entries.push(entry);
      continue;
    }

    const [parent, child] = entry.split("->");

    if (parent === child) {
      invalid_entries.push(entry);
      continue;
    }

    if (seenEdges.has(entry)) {
      if (!reportedDuplicates.has(entry)) {
        duplicate_edges.push(entry);
        reportedDuplicates.add(entry);
      }
      continue;
    }

    seenEdges.add(entry);

    if (childParent.has(child)) {
      continue;
    }

    childParent.set(child, parent);
    usedEdges.push([parent, child]);

    addNodeOnce(nodeOrder, seenNodes, parent);
    addNodeOnce(nodeOrder, seenNodes, child);
  }

  const childrenMap = new Map();
  const undirectedMap = new Map();

  function ensureNode(map, node) {
    if (!map.has(node)) {
      map.set(node, []);
    }
  }

  for (const [parent, child] of usedEdges) {
    ensureNode(childrenMap, parent);
    ensureNode(childrenMap, child);

    childrenMap.get(parent).push(child);

    ensureNode(undirectedMap, parent);
    ensureNode(undirectedMap, child);

    undirectedMap.get(parent).push(child);
    undirectedMap.get(child).push(parent);
  }

  const visited = new Set();
  const hierarchies = [];

  for (const startNode of nodeOrder) {
    if (visited.has(startNode)) continue;

    const stack = [startNode];
    const component = new Set();

    visited.add(startNode);

    while (stack.length > 0) {
      const current = stack.pop();
      component.add(current);

      const neighbours = undirectedMap.get(current) || [];

      for (const neighbour of neighbours) {
        if (!visited.has(neighbour)) {
          visited.add(neighbour);
          stack.push(neighbour);
        }
      }
    }

    const componentNodes = [...component];

    let rootCandidates = componentNodes.filter(node => !childParent.has(node));
    rootCandidates.sort();

    let root;

    if (rootCandidates.length > 0) {
      root = rootCandidates[0];
    } else {
      root = [...componentNodes].sort()[0];
    }

    const hasCycle = detectCycle(component, childrenMap);

    if (hasCycle) {
      hierarchies.push({
        root,
        tree: {},
        has_cycle: true
      });
      continue;
    }

    const tree = {};
    tree[root] = buildNestedTree(root, childrenMap);

    hierarchies.push({
      root,
      tree,
      depth: calculateDepth(root, childrenMap)
    });
  }

  let total_trees = 0;
  let total_cycles = 0;
  let largest_tree_root = "";
  let largestDepth = -1;

  for (const hierarchy of hierarchies) {
    if (hierarchy.has_cycle) {
      total_cycles++;
    } else {
      total_trees++;

      if (
        hierarchy.depth > largestDepth ||
        (hierarchy.depth === largestDepth && hierarchy.root < largest_tree_root)
      ) {
        largestDepth = hierarchy.depth;
        largest_tree_root = hierarchy.root;
      }
    }
  }

  return {
    ...PROFILE,
    hierarchies,
    invalid_entries,
    duplicate_edges,
    summary: {
      total_trees,
      total_cycles,
      largest_tree_root
    }
  };
}

app.get("/", (req, res) => {
  res.json({
    message: "BFHL hierarchy API is running. Use POST /bfhl."
  });
});

app.post("/bfhl", (req, res) => {
  try {
    const data = req.body.data;

    if (!Array.isArray(data)) {
      return res.status(400).json({
        error: "Request body must contain data as an array."
      });
    }

    const result = processHierarchy(data);
    return res.status(200).json(result);
  } catch (error) {
    return res.status(500).json({
      error: "Something went wrong while processing the hierarchy."
    });
  }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});