export const categories = ["Security Tooling", "Extensions", "Frameworks", "Utilities"] as const;
export type Category = (typeof categories)[number];

export type Tool = {
  repo: string;
  description: string;
  category: Category;
  language: string;
  /** Latest release tag, or a status word such as "active" when there is no release. */
  version: string;
  command: string;
  license: string;
  docs?: string;
};

/** A slot for a project that has no public repository yet. Move it to `tools` once it does. */
export type PlannedTool = { name: string; description: string; category: Category };

export const tools: Tool[] = [
  {
    repo: "OWASP/OWASP-Hunting",
    description:
      "Testing payloads, attack vectors and methodology notes for web, API and cloud targets, sorted by vulnerability class. Browse it on GitHub or install it from PyPI.",
    category: "Security Tooling",
    language: "Python",
    version: "v1.0.5",
    command: "pip install owasp-hunting",
    license: "MIT",
    docs: "https://hunting.owasp.org/",
  },
  {
    repo: "0x5t4l1n/ExecuTrace",
    description:
      "Records the terminal commands and file changes of a session as a workflow, then replays them, with dry-run and explain modes.",
    category: "Utilities",
    language: "Python",
    version: "v1.0.2",
    command: "pip install exectrace-workflow",
    license: "MPL-2.0",
    docs: "https://exectrace.w4nn4d13.in/",
  },
  {
    repo: "th30d4y/OpenLearnX",
    description:
      "Learning and assessment platform with adaptive quizzes, sandboxed code execution and on-chain certificates.",
    category: "Frameworks",
    language: "JavaScript",
    version: "v3.0.2",
    command: "git clone https://github.com/th30d4y/OpenLearnX.git",
    license: "AGPL-3.0",
    docs: "https://openlearnx.w4nn4d13.in/",
  },
];

export const planned: PlannedTool[] = [
  { name: "Burp Suite extension", description: "Reserved for a Burp extension.", category: "Extensions" },
  { name: "MCP server", description: "Reserved for a Model Context Protocol server.", category: "Extensions" },
  { name: "Command-line tool", description: "Reserved for a standalone CLI.", category: "Utilities" },
];
