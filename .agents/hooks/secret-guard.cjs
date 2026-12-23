"use strict";

/**
 * Antigravity PreToolUse secret guard for yokbisainggris.
 *
 * Workspace hooks in Antigravity fail open when a hook process crashes, times
 * out, or emits invalid JSON. Therefore this script always catches errors,
 * defaults to {"decision":"deny","reason":"..."}, and exits with code 0.
 *
 * NOTE: This hook is a defense-in-depth layer only and does not replace
 * Antigravity permission presets, terminal sandboxing, or OS/file permissions.
 */

const fs = require("node:fs");
const path = require("node:path");

let decided = false;

function emit(decision, reason) {
  if (decided) return;
  decided = true;
  const payload = reason ? { decision, reason } : { decision };
  process.stdout.write(JSON.stringify(payload) + "\n");
  process.exitCode = 0;
}

function allow() {
  emit("allow");
}

function deny(reason) {
  emit("deny", reason || "Blocked by workspace secret-guard policy.");
}

process.on("uncaughtException", () => {
  deny("Secret guard encountered an unexpected error; failing closed.");
});

process.on("unhandledRejection", () => {
  deny("Secret guard encountered an unhandled rejection; failing closed.");
});

const FILE_TOOLS = new Set(["read_file", "write_file", "edit_file"]);
const COMMAND_TOOLS = new Set(["run_command"]);

const BLOCKED_DIR_SEGMENTS = new Set([
  ".ssh",
  ".gnupg",
  ".aws",
  ".kube",
  "secrets",
  "private_keys",
  "backups",
  "dumps",
]);

const BLOCKED_EXACT_FILENAMES = new Set([
  ".npmrc",
  ".pypirc",
  ".netrc",
  ".git-credentials",
  ".pgpass",
  "pgpass.conf",
  ".htpasswd",
  ".dockercfg",
  "kubeconfig",
  "secrets.json",
  "secrets.yaml",
  "secrets.yml",
  "secrets.toml",
  "secrets.ini",
]);

const BLOCKED_EXTENSIONS = [
  ".pem",
  ".key",
  ".p12",
  ".pfx",
  ".p8",
  ".jks",
  ".keystore",
  ".pkcs12",
  ".der",
  ".ppk",
  ".sql",
  ".dump",
  ".bak",
  ".sqlite",
  ".sqlite3",
  ".db",
  ".sql.gz",
  ".sql.zip",
  ".dump.gz",
  ".bak.gz",
];

const SAFE_ENV_TEMPLATE_RE =
  /^\.env(\.[a-z0-9_-]+)*\.(example|sample|template)$/;
const PRIVATE_SSH_KEY_RE = /^id_(rsa|ed25519|ecdsa|dsa)(\..*)?$/;
const SERVICE_ACCOUNT_RE = /^.*service[-_]?account.*\.json$/;

function stripWin32TrailingDotsSpaces(segment) {
  return segment.replace(/[. ]+$/, "");
}

function isPlainObject(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function decodeIfEncoded(raw) {
  if (!/%[0-9a-fA-F]{2}/.test(raw)) {
    return raw;
  }
  return decodeURIComponent(raw);
}

function resolveWithExistingRealpath(winPath) {
  const normalized = path.win32.resolve(winPath);
  const tail = [];
  let current = normalized;

  while (true) {
    try {
      const real = fs.realpathSync.native(current);
      return tail.length ? path.win32.join(real, ...tail.reverse()) : real;
    } catch (err) {
      if (err && (err.code === "ENOENT" || err.code === "ENOTDIR")) {
        const parent = path.win32.dirname(current);
        if (parent === current) {
          return normalized;
        }
        tail.push(path.win32.basename(current));
        current = parent;
        continue;
      }
      throw err;
    }
  }
}

function normalizeCandidatePath(rawPath, baseDir) {
  if (typeof rawPath !== "string") {
    return { error: "File path argument must be a string." };
  }

  let cleaned = rawPath.trim();
  if (!cleaned || cleaned.includes("\0") || /[\r\n]/.test(cleaned)) {
    return { error: "Empty or malformed file path." };
  }

  if (/^file:\/\//i.test(cleaned)) {
    cleaned = cleaned.replace(/^file:\/\/\/?/i, "");
    try {
      cleaned = decodeURIComponent(cleaned);
    } catch {
      return { error: "Malformed file URI path." };
    }
  } else if (/%[0-9a-fA-F]{2}/.test(cleaned)) {
    try {
      cleaned = decodeIfEncoded(cleaned);
    } catch {
      return { error: "Malformed percent-encoded path." };
    }
  }

  // Normalize separators and strip Win32 extended-length prefix (\\?\ or //?/).
  cleaned = cleaned.replace(/\\/g, "/");
  cleaned = cleaned.replace(/^\/\/[?.]\//, "");

  // Reject drive-relative Windows paths like "C:foo" that depend on per-drive CWD.
  if (/^[a-zA-Z]:(?![/])/.test(cleaned)) {
    return { error: "Ambiguous drive-relative Windows path is not allowed." };
  }

  // Reject wildcard/glob characters in single-file tool paths.
  if (/[*?]/.test(cleaned)) {
    return { error: "Wildcard characters in file path are not allowed." };
  }

  const isAbsolute =
    /^[a-zA-Z]:\//.test(cleaned) ||
    cleaned.startsWith("//") ||
    cleaned.startsWith("/");

  const winInput = cleaned.replace(/\//g, "\\");

  let lexical;
  if (/^[a-zA-Z]:\\/.test(winInput) || winInput.startsWith("\\\\")) {
    lexical = path.win32.resolve(winInput);
  } else {
    if (typeof baseDir !== "string" || !baseDir.trim()) {
      return {
        error: "Cannot resolve relative or root-relative path without cwd.",
      };
    }
    const cleanBase = baseDir.trim().replace(/\//g, "\\");
    if (!/^[a-zA-Z]:\\/.test(cleanBase) && !cleanBase.startsWith("\\\\")) {
      return { error: "Workspace cwd must be an absolute path." };
    }
    if (isAbsolute && winInput.startsWith("\\")) {
      const root = path.win32.parse(cleanBase).root;
      lexical = path.win32.resolve(root, winInput.slice(1));
    } else {
      lexical = path.win32.resolve(cleanBase, winInput);
    }
  }

  let realResolved = lexical;
  try {
    realResolved = resolveWithExistingRealpath(lexical);
  } catch {
    return { error: "Unable to resolve path safely on filesystem." };
  }

  return { lexical, realResolved };
}

function checkNormalizedWinPath(winPath) {
  const slashPath = winPath.replace(/\\/g, "/").toLowerCase();
  const segments = slashPath.split("/").filter(Boolean);
  if (segments.length === 0) {
    return "Path resolves to an empty target.";
  }

  // Reject NTFS alternate data streams (e.g. .env:secret or file.txt:stream).
  for (let i = 0; i < segments.length; i += 1) {
    const seg = segments[i];
    if (i === 0 && /^[a-z]:$/.test(seg)) continue;
    if (seg.includes(":")) {
      return "NTFS alternate data streams or colon suffixes are not allowed.";
    }
  }

  // Block sensitive machine-local Antigravity config/conversation stores.
  if (
    slashPath.includes("/.gemini/config/") ||
    slashPath.endsWith("/.gemini/config") ||
    slashPath.includes("/.gemini/antigravity-cli/") ||
    slashPath.endsWith("/.gemini/antigravity-cli") ||
    slashPath.includes("/.gemini/antigravity/conversations/") ||
    slashPath.endsWith("/.gemini/antigravity/antigravity_state.pbtxt")
  ) {
    return "Access to local Antigravity configuration or state stores is denied.";
  }

  // Check directory segments (and all intermediate segments).
  for (let i = 0; i < segments.length; i += 1) {
    const cleanedSeg = stripWin32TrailingDotsSpaces(segments[i]);
    if (i === 0 && /^[a-z]:$/.test(cleanedSeg)) continue;
    if (BLOCKED_DIR_SEGMENTS.has(cleanedSeg)) {
      return `Access to sensitive directory '${cleanedSeg}' is denied.`;
    }
  }

  const rawBase = segments[segments.length - 1];
  const base = stripWin32TrailingDotsSpaces(rawBase);

  const isSafeEnvTemplate = SAFE_ENV_TEMPLATE_RE.test(base);

  if (
    (base === ".env" || base.startsWith(".env.") || base.endsWith(".env")) &&
    !isSafeEnvTemplate
  ) {
    return `Access to environment secret file '${base}' is denied.`;
  }

  if (BLOCKED_EXACT_FILENAMES.has(base)) {
    return `Access to sensitive credential/config file '${base}' is denied.`;
  }

  if (base.includes("credentials") && base.endsWith(".json")) {
    return `Access to credential JSON file '${base}' is denied.`;
  }

  if (SERVICE_ACCOUNT_RE.test(base)) {
    return `Access to service account file '${base}' is denied.`;
  }

  if (PRIVATE_SSH_KEY_RE.test(base) && !base.endsWith(".pub")) {
    return `Access to private SSH key '${base}' is denied.`;
  }

  for (const ext of BLOCKED_EXTENSIONS) {
    if (base.endsWith(ext)) {
      return `Access to sensitive key, certificate, database, or backup file ('${ext}') is denied.`;
    }
  }

  return null;
}

function inspectFileTool(args, baseDir) {
  const pathKeys = [
    "Path",
    "path",
    "file_path",
    "filePath",
    "TargetFile",
    "target_file",
    "TargetPath",
    "targetPath",
  ];

  const candidatePaths = [];
  for (const key of pathKeys) {
    if (Object.prototype.hasOwnProperty.call(args, key)) {
      candidatePaths.push(args[key]);
    }
  }

  if (candidatePaths.length === 0) {
    return deny("Missing file path argument in tool call.");
  }

  for (const candidate of candidatePaths) {
    const normalized = normalizeCandidatePath(candidate, baseDir);
    if (normalized.error) {
      return deny(normalized.error);
    }

    const lexicalReason = checkNormalizedWinPath(normalized.lexical);
    if (lexicalReason) {
      return deny(lexicalReason);
    }

    if (normalized.realResolved !== normalized.lexical) {
      const realReason = checkNormalizedWinPath(normalized.realResolved);
      if (realReason) {
        return deny(realReason);
      }
    }
  }

  return allow();
}

function inspectRunCommand(args) {
  const cmdValue =
    args.CommandLine !== undefined
      ? args.CommandLine
      : args.command !== undefined
        ? args.command
        : args.cmd;

  if (typeof cmdValue !== "string" || !cmdValue.trim()) {
    return deny("Missing or invalid CommandLine argument.");
  }

  if (cmdValue.includes("\0")) {
    return deny("CommandLine contains NUL byte.");
  }

  const normalized = cmdValue.replace(/\\/g, "/");
  let decoded = normalized;
  if (/%[0-9a-fA-F]{2}/.test(normalized)) {
    try {
      decoded = decodeURIComponent(normalized);
    } catch {
      return deny("CommandLine contains malformed percent-encoding.");
    }
  }
  const lower = decoded.toLowerCase();

  // Block common shell obfuscation / encoding tricks.
  if (
    /(?:^|\s)-(?:e|en|enc|enco|encod|encodedcommand)\s+/i.test(cmdValue) ||
    /frombase64string/i.test(cmdValue) ||
    /(?:^|[;&|]\s*)(?:invoke-expression|iex)(?:\s|$)/i.test(cmdValue) ||
    /\[char\]\s*46/i.test(cmdValue) ||
    /["']\.e["']\s*\+\s*["']nv/i.test(cmdValue)
  ) {
    return deny("Obfuscated or encoded shell commands are denied.");
  }

  // Block environment dumping / secret export primitives.
  if (
    /\bprintenv\b/i.test(cmdValue) ||
    /\b(?:get-childitem|gci|dir|ls|get-item|gi|get-content|gc)\s+env:/i.test(
      cmdValue
    ) ||
    /\$env:/i.test(cmdValue) ||
    /\bprocess\.env\b/i.test(cmdValue) ||
    /\bos\.(?:environ|getenv)\b/i.test(cmdValue) ||
    /(?:^|[;&|]\s*)env(?:\s*$|\s*[|>])/i.test(cmdValue) ||
    /(?:^|[;&|]\s*)set(?:\s*$|\s*[|>])/i.test(cmdValue) ||
    /\bcmd(?:\.exe)?\s+\/c\s+set\b/i.test(cmdValue)
  ) {
    return deny("Commands that dump or inspect environment variables are denied.");
  }

  // Block references to .env files unless clearly safe templates (.example/.sample/.template).
  const dotEnvMatches =
    lower.match(
      /(?:^|[\s"'`=;:/()])\.env(?:\.[a-z0-9._-]*)*(?=$|[\s"'`;:),&|])/g
    ) || [];
  for (const rawMatch of dotEnvMatches) {
    const token = rawMatch.replace(/^[\s"'`=;:/()]+/, "");
    if (!SAFE_ENV_TEMPLATE_RE.test(token)) {
      return deny(`Command references restricted environment file '${token}'.`);
    }
  }

  if (/(?:^|[\s"'`=;:/()])[a-z0-9_-]+\.env(?=$|[\s"'`;:),&|])/i.test(lower)) {
    return deny("Command references a .env file.");
  }

  // Block sensitive extensions at token boundaries.
  const extMatch = lower.match(
    /(?:^|[\s"'`=;:/()a-z0-9_.-])\.(pem|key|p12|pfx|p8|jks|keystore|pkcs12|der|ppk|sql|dump|bak|sqlite|sqlite3|db)(?:\.gz|\.zip)?(?=$|[\s"'`;:),&|])/i
  );
  if (extMatch) {
    return deny(
      `Command references restricted sensitive file extension '.${extMatch[1]}'.`
    );
  }

  // Block credential / key filenames and restricted directories.
  if (
    /[a-z0-9_.-]*credentials[a-z0-9_.-]*\.json(?=$|[\s"'`;:),&|])/i.test(
      lower
    ) ||
    /[a-z0-9_.-]*service[-_]?account[a-z0-9_.-]*\.json(?=$|[\s"'`;:),&|])/i.test(
      lower
    ) ||
    /(?:^|[\s"'`/])(\.git-credentials|\.pgpass|pgpass\.conf|\.npmrc|\.pypirc|\.netrc|\.htpasswd|\.dockercfg|kubeconfig|secrets\.(?:json|ya?ml|toml|ini))(?=$|[\s"'`;:),&|])/i.test(
      lower
    ) ||
    /(?:^|[\s"'`/])id_(?:rsa|ed25519|ecdsa|dsa)(?:\.[a-z0-9_-]+)?(?=$|[\s"'`;:),&|])/i.test(
      lower
    ) ||
    /(?:^|[\s"'`/])(\.ssh|\.gnupg|\.aws|\.kube|secrets|private_keys|backups|dumps)(?:$|[\s"'`/])/i.test(
      lower
    ) ||
    /\.gemini\/(?:config|antigravity-cli|antigravity\/conversations|antigravity\/antigravity_state\.pbtxt)/i.test(
      lower
    )
  ) {
    return deny("Command references a restricted credential, key, or config path.");
  }

  return allow();
}

function handleInput(rawInput) {
  if (typeof rawInput !== "string" || !rawInput.trim()) {
    return deny("Empty hook stdin payload.");
  }

  let payload;
  try {
    payload = JSON.parse(rawInput);
  } catch {
    return deny("Invalid JSON hook stdin payload.");
  }

  if (!isPlainObject(payload) || !isPlainObject(payload.toolCall)) {
    return deny("Missing toolCall object in hook payload.");
  }

  const toolName = payload.toolCall.name;
  const args = payload.toolCall.args;

  if (typeof toolName !== "string" || !toolName) {
    return deny("Missing toolCall.name in hook payload.");
  }

  if (!isPlainObject(args)) {
    return deny("Missing or invalid toolCall.args in hook payload.");
  }

  const baseDir =
    typeof payload.cwd === "string" && payload.cwd.trim()
      ? payload.cwd
      : Array.isArray(payload.workspacePaths) &&
          typeof payload.workspacePaths[0] === "string"
        ? payload.workspacePaths[0]
        : "";

  if (FILE_TOOLS.has(toolName)) {
    return inspectFileTool(args, baseDir);
  }

  if (COMMAND_TOOLS.has(toolName)) {
    return inspectRunCommand(args);
  }

  return deny(`Unhandled tool '${toolName}' in secret-guard hook.`);
}

let chunks = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", (chunk) => {
  chunks += chunk;
});
process.stdin.on("end", () => {
  try {
    handleInput(chunks);
  } catch {
    deny("Secret guard failed while evaluating tool call; failing closed.");
  }
});
process.stdin.on("error", () => {
  deny("Failed to read hook stdin stream.");
});
