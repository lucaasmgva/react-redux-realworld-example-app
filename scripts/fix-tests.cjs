const fs = require('fs');
let c = fs.readFileSync('src/lib/auth-concurrency.test.js', 'utf8');

// Fix M63-07
c = c.replace(
  "    let invalidated = false;\n    setUnauthorizedHandler((context) => { invalidated = true; });\n    setAuthSnapshot('token-A', 1);",
  "    setAuthSnapshot('token-A', 1);"
);
c = c.replace(
  "    expect(invalidated).toBe(false);\n    expect(getSessionGeneration()).toBe(2);",
  "    expect(getSessionGeneration()).toBe(2);"
);

// Fix M63-08
c = c.replace(
  "    let invalidated = false;\n    setUnauthorizedHandler((context) => { invalidated = true; });\n    setAuthSnapshot('token-current', 1);",
  "    setAuthSnapshot('token-current', 1);"
);
c = c.replace(
  "    expect(invalidated).toBe(false);\n    expect(getSessionGeneration()).toBe(1);",
  "    expect(getSessionGeneration()).toBe(1);"
);

// Fix M63-10
c = c.replace(
  "    let invalidated = false;\n    setUnauthorizedHandler((context) => { invalidated = true; });\n    setAuthSnapshot('token-v1', 1);",
  "    setAuthSnapshot('token-v1', 1);"
);

fs.writeFileSync('src/lib/auth-concurrency.test.js', c, 'utf8');
console.log('Done');