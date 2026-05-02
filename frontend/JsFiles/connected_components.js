let nodes, ed;
let components = [];

console.log("Connected Components JS Loaded");

/* ================= MAIN FUNCTION ================= */

function runConnectedComponents() {
    nodes = Number(document.getElementById("n").value);

    if (isNaN(nodes) || nodes <= 0) {
        alert("Enter valid number of nodes");
        return;
    }

    const edgeInput = document.getElementById("edges").value.trim();

    if (!edgeInput) {
        alert("Enter edges");
        return;
    }

    ed = edgeInput.split(",")
        .map(e => e.trim().split("-").map(Number));

    let adjList = Array.from({ length: nodes }, () => []);

    ed.forEach(([u, v]) => {
        if (isNaN(u) || isNaN(v) || u >= nodes || v >= nodes) return;
        adjList[u].push(v);
        if (!document.getElementById("directedBtn").classList.contains("active")) {
            adjList[v].push(u);
        }
    });

    resetGraph();

    steps = [];
    run(adjList);
    StepController.load(steps);

    if (document.getElementById('statusText')) {
        document.getElementById('statusText').textContent = steps.length + ' steps generated';
    }

    StepController.play();
}

/* ================= STEP GENERATOR ================= */

function run(adjList) {
    const visited = Array(nodes).fill(false);
    components = [];
    let compId = 0;

    for (let i = 0; i < nodes; i++) {
        if (!visited[i]) {
            let comp = [];
            let queue = [i];
            visited[i] = true;

            steps.push({ t: "active", u: i });
            steps.push({ t: "visit", u: i, id: compId });

            while (queue.length) {
                const u = queue.shift();
                comp.push(u);

                for (const v of adjList[u]) {
                    if (!visited[v]) {
                        visited[v] = true;
                        queue.push(v);
                        steps.push({ t: "edge", u, v });
                        steps.push({ t: "active", u: v });
                        steps.push({ t: "visit", u: v, id: compId });
                    }
                }
            }
            components.push(comp);
            compId++;
        }
    }
    steps.push({ t: "done", components: components });
}

/* ================= APPLY STEP ================= */

function applyStep(s) {
    if (!nodeBodies) return;

    const colors = [
        "#22c55e", // green
        "#3b82f6", // blue
        "#facc15", // yellow
        "#ef4444", // red
        "#a855f7", // purple
        "#14b8a6", // teal
        "#f97316", // orange
        "#ec4899", // pink
    ];

    if (s.t === "active") {
        if (nodeBodies[s.u]) {
            nodeBodies[s.u].render.fillStyle = "#facc15"; // active
        }
    }

    if (s.t === "visit") {
        if (nodeBodies[s.u]) {
            const c = s.id % colors.length;
            nodeBodies[s.u].render.fillStyle = colors[c]; 
        }
    }

    if (s.t === "edge") {
        edgeList.forEach(e => {
            if ((e.u === s.u && e.v === s.v) || (e.u === s.v && e.v === s.u)) {
                e.active = true;
            }
        });
    }

    if (s.t === "done") {
        let box = document.getElementById("componentOutput");
        if (!box) {
            box = document.createElement("div");
            box.id = "componentOutput";
            box.className = "component-box";
            document.querySelector(".right-panel").appendChild(box);
        }

        let output = "";
        s.components.forEach((comp, i) => {
            output += `Component ${i}: ${comp.join(" → ")}\n`;
        });
        box.textContent = output;
    }
}

/* ================= RESET GRAPH ================= */

function resetGraph() {
    nodeBodies.forEach(node => {
        node.render.fillStyle = "#020617";
    });

    edgeList.forEach(edge => {
        edge.active = false;
        edge.cycle = false;
    });

    let box = document.getElementById("componentOutput");
    if (box) {
        box.textContent = "";
    }
}

/* ================= CODE DISPLAY ================= */

function showCode(lang) {
    const codeArea = document.getElementById("codeArea");
    if (!codeArea) return;
    
    let code = "";

    if (lang === "cpp") {
        code = `#include <bits/stdc++.h>
using namespace std;

void bfs(int start, vector<vector<int>>& adj, vector<bool>& visited, vector<int>& comp) {
    queue<int> q;
    q.push(start);
    visited[start] = true;

    while(!q.empty()) {
        int u = q.front();
        q.pop();
        comp.push_back(u);

        for(int v : adj[u]) {
            if(!visited[v]) {
                visited[v] = true;
                q.push(v);
            }
        }
    }
}

vector<vector<int>> connectedComponents(int n, vector<vector<int>>& adj) {
    vector<bool> visited(n, false);
    vector<vector<int>> components;

    for(int i = 0; i < n; i++) {
        if(!visited[i]) {
            vector<int> comp;
            bfs(i, adj, visited, comp);
            components.push_back(comp);
        }
    }
    return components;
}`;
    } else if (lang === "java") {
        code = `import java.util.*;

class ConnectedComponents {
    static void bfs(int start, List<List<Integer>> adj, boolean[] visited, List<Integer> comp) {
        Queue<Integer> q = new LinkedList<>();
        q.add(start);
        visited[start] = true;

        while(!q.isEmpty()) {
            int u = q.poll();
            comp.add(u);

            for(int v : adj.get(u)) {
                if(!visited[v]) {
                    visited[v] = true;
                    q.add(v);
                }
            }
        }
    }

    static List<List<Integer>> getComponents(int n, List<List<Integer>> adj) {
        boolean[] visited = new boolean[n];
        List<List<Integer>> components = new ArrayList<>();

        for(int i = 0; i < n; i++) {
            if(!visited[i]) {
                List<Integer> comp = new ArrayList<>();
                bfs(i, adj, visited, comp);
                components.add(comp);
            }
        }
        return components;
    }
}`;
    } else if (lang === "python") {
        code = `from collections import deque

def get_components(n, adj):
    visited = [False] * n
    components = []

    for i in range(n):
        if not visited[i]:
            comp = []
            q = deque([i])
            visited[i] = True

            while q:
                u = q.popleft()
                comp.append(u)

                for v in adj[u]:
                    if not visited[v]:
                        visited[v] = True
                        q.append(v)
            
            components.append(comp)
            
    return components`;
    }

    codeArea.textContent = code;
}
