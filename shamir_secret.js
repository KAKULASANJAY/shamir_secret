const fs = require("fs");

// Utility to decode base-N strings safely for large values
function parseBigInt(str, base) {
    // JavaScript can parse up to base 36 by default for BigInts
    return BigInt(str, base);
}

// Read JSON from file
function loadRoots(filePath) {
    const content = fs.readFileSync(filePath, "utf8");
    return JSON.parse(content);
}

// Convert every root from provided base to integer
function decodePoints(data) {
    const points = [];
    Object.entries(data).forEach(([k, v]) => {
        if (k === "keys") return;
        const x = BigInt(k);
        const base = parseInt(v.base);
        const yStr = v.value.toLowerCase();
        // Support for alphabets up to base 36 (since JS BigInt supports that natively)
        // For larger bases, a manual parse function is required
        const y = BigInt(parseInt(yStr, base));
        points.push({ x, y });
    });
    return points;
}

// Lagrange Interpolation at x=0 (for constant term)
// See: https://en.wikipedia.org/wiki/Lagrange_polynomial
function lagrangeAtZero(points, k) {
    let result = BigInt(0);
    for (let i = 0; i < k; ++i) {
        let xi = points[i].x;
        let yi = points[i].y;
        let numer = BigInt(1);
        let denom = BigInt(1);
        for (let j = 0; j < k; ++j) {
            if (j === i) continue;
            let xj = points[j].x;
            numer *= -xj;
            denom *= (xi - xj);
        }
        // Use division for integer/bigint
        // For modular polynomials, mod operations would be used, but not specified here
        result += yi * numer / denom;
    }
    return result;
}

// MAIN LOGIC
function solve(filePath) {
    const data = loadRoots(filePath);
    const points = decodePoints(data);
    // Sort keys numerically for consistency
    points.sort((a, b) => (a.x < b.x ? -1 : 1));
    const k = data.keys.k;
    // Use the first k points for interpolation
    const secret = lagrangeAtZero(points, k);
    return secret.toString();
}

// Run it on both testcases
console.log("Copy both input JSONs as testcase1.json and testcase2.json in the same folder as this script.");

// Outputs both secrets
console.log("Secret for Testcase 1:", solve("testcase1.json"));
console.log("Secret for Testcase 2:", solve("testcase2.json"));
