import { readFileSync } from "node:fs";
import * as path from "node:path";
import { describe, expect, test } from "bun:test";

const repoRoot = path.resolve(import.meta.dir, "../..");
const ARM_RUNNER = "hikae-2vcpu-ubuntu-2404";

function read(relativePath: string): string {
  return readFileSync(path.join(repoRoot, relativePath), "utf8");
}

describe("CI configuration", () => {
  test("default test workflow runs on the hikae ARM64 runner", () => {
    const workflow = read(".github/workflows/test.yml");
    expect(workflow).toContain(`runs-on: ${ARM_RUNNER}`);
    expect(workflow).not.toContain("runs-on: ubuntu-latest");
  });

  test("VS Code test workflow uses the hikae ARM64 runner", () => {
    const workflow = read(".github/workflows/vscode-test.yml");
    expect(workflow).toContain("os: [hikae-2vcpu-ubuntu-2404]");
    expect(workflow).toContain(`runner: ${ARM_RUNNER}`);
    expect(workflow).not.toContain("os: [ubuntu-latest");
  });

  test("test:vscode compiles the e2e tests before running them", () => {
    const pkg = JSON.parse(read("package.json"));
    expect(pkg.scripts["test:vscode"]).toContain("compile:tests");
    expect(pkg.scripts["test:vscode"]).toContain("out/tests/e2e/runTest.js");
    expect(pkg.scripts["compile:tests"]).toContain("tsconfig.test.json");
  });

  test("the lint script that CI runs reports problems instead of fixing them", () => {
    const pkg = JSON.parse(read("package.json"));
    expect(pkg.scripts.lint).toContain("biome check");
    expect(pkg.scripts.lint).not.toContain("--write");
    for (const workflow of ["test.yml", "vscode-test.yml"]) {
      expect(read(`.github/workflows/${workflow}`)).toContain("run: bun run lint\n");
    }
  });

  test("the package holds the bundle, not node_modules", () => {
    const pkg = JSON.parse(read("package.json"));
    expect(pkg.scripts.package).toContain("--no-dependencies");
    const rules = read(".vscodeignore")
      .split("\n")
      .filter((line) => line && !line.startsWith("#"));
    expect(rules[0]).toBe("**");
    expect(rules).toContain(`!${pkg.main.replace("./", "")}`);
    expect(rules.some((rule) => rule.startsWith("!node_modules"))).toBe(false);
  });

  test("the bundle does not carry the build machine's environment", () => {
    expect(read("vite.config.mts")).not.toContain("process.env");
  });
});
