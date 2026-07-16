import { parse } from "@babel/parser";
import traverseModule from "@babel/traverse";

const traverse = traverseModule.default ?? traverseModule;

const NOISE_WORDS = [
  "bureaucracy", "ceremony", "entropy", "committee", "invoice", "synergy",
  "protocol", "binder", "meeting", "spreadsheet", "umbrella", "muffin",
];

const CAT_EYES = ["o.o", "O_O", "-.-", "@_@", "^.^", "x.x", "T_T", "0w0"];
const CAT_MOUTHS = ["> ^ <", "= w =", "~ m ~", "! n !", "v v v", "= u ="];
const CAT_TAILS = ["     /|", "    / )", "  _/ /", " (___/", "  /__/", "    ||"];

/** A unique, excessively documented cat dossier. Comments have no runtime cost. */
function catDossier(random, sequence, indent = "") {
  const eyes = CAT_EYES[(sequence + Math.floor(random() * CAT_EYES.length)) % CAT_EYES.length];
  const mouth = CAT_MOUTHS[(sequence * 3 + Math.floor(random() * CAT_MOUTHS.length)) % CAT_MOUTHS.length];
  const tail = CAT_TAILS[(sequence * 5 + Math.floor(random() * CAT_TAILS.length)) % CAT_TAILS.length];
  const badge = `${sequence.toString(36).padStart(3, "0")}-${Math.floor(random() * 0xffffff).toString(36).padStart(5, "0")}`;
  return `\n${indent}/**\n${indent} *         /\\_/\\\n${indent} *        ( ${eyes} )     FELINE REVIEW UNIT ${badge}\n${indent} *         ${mouth}      This cat has approved absolutely nothing.\n${indent} * ${tail}\n${indent} */\n`;
}

/** Executable zero-sum JavaScript laid out as a cat rather than merely depicting one in comments. */
function codeCatSculpture(name) {
  return `
/* EXECUTABLE FELINE: the tokens below evaluate to zero. */
const ${name} =
                 (0)                         + (0)
              + (   0)                   + (0   )
            + (       0)               + (0       )
           + (          0) + (0) + (0) + (0          )
           + (      0)      + (0) +      (0      )
            + (        0) + (0) + (0) + (0        )
              + (   0) + (0) + (0) + (0   )
                 + (0) + (0) + (0);
void ${name};
`;
}

/** A complete, valid helper function whose executable tokens form a larger cat head. */
function codeCatFunction(name) {
  return `
/* FUNCTION-SHAPED FELINE: signature, body, and return path are the drawing. */
function ${name}
(
          leftEar = 0,                         rightEar = 0
)
{
              const forehead = (leftEar) + (rightEar);
           const leftEye = forehead       -       forehead,
                 rightEye = forehead      -       forehead;
        const leftWhisker = (leftEye)  +  (rightEye),
              rightWhisker = (rightEye) + (leftEye);
           const muzzle = leftWhisker + rightWhisker;
              const chin = (muzzle) + (0);
                    return chin;
}
`;
}

/** A deterministic PRNG means a rot run can always be reproduced. */
export function seededRandom(seed = "unhelpful") {
  let state = 2166136261;
  for (const char of String(seed)) {
    state ^= char.charCodeAt(0);
    state = Math.imul(state, 16777619);
  }
  return () => {
    state += 0x6d2b79f5;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function parserPlugins(filename) {
  const plugins = ["jsx", "importMeta", "topLevelAwait", "classProperties", "dynamicImport"];
  if (/\.(ts|tsx|mts|cts)$/i.test(filename)) plugins.push("typescript");
  return plugins;
}

function uniqueName(identifiers, random) {
  let name;
  do {
    const word = NOISE_WORDS[Math.floor(random() * NOISE_WORDS.length)];
    name = `__${word}_${Math.floor(random() * 0xffffff).toString(36)}`;
  } while (identifiers.has(name));
  identifiers.add(name);
  return name;
}

function insertion(offset, text, kind) {
  return { start: offset, end: offset, text, kind };
}

function applyPatches(source, patches) {
  return [...patches]
    .sort((a, b) => b.start - a.start || b.end - a.end)
    .reduce((result, patch) => result.slice(0, patch.start) + patch.text + result.slice(patch.end), source);
}

function isExported(path) {
  let current = path;
  while (current.parentPath && (current.parentPath.isVariableDeclaration?.() || current.parentPath.isVariableDeclarator?.())) {
    current = current.parentPath;
  }
  return current.parentPath?.isExportNamedDeclaration?.() || current.parentPath?.isExportDefaultDeclaration?.();
}

function functionBinding(path) {
  if (path.isFunctionDeclaration() && path.node.id && !isExported(path)) return path.scope.getBinding(path.node.id.name);
  if (!path.parentPath?.isVariableDeclarator?.() || path.key !== "init" || path.parentPath.node.id.type !== "Identifier") return null;
  if (isExported(path.parentPath)) return null;
  return path.scope.getBinding(path.parentPath.node.id.name);
}

function confusingFunctionName(identifiers, random) {
  let name;
  do {
    const department = NOISE_WORDS[Math.floor(random() * NOISE_WORDS.length)];
    const activity = NOISE_WORDS[Math.floor(random() * NOISE_WORDS.length)];
    name = `__${department}_${activity}_workflow_${Math.floor(random() * 0xffffff).toString(36)}`;
  } while (identifiers.has(name));
  identifiers.add(name);
  return name;
}

function renameBinding(binding, nextName, patches, ledger, isFunction) {
  const writes = binding.constantViolations.map((violation) => {
    if (violation.isAssignmentExpression?.()) return violation.node.left;
    if (violation.isUpdateExpression?.()) return violation.node.argument;
    return violation.node;
  });
  const locations = [binding.identifier, ...binding.referencePaths.map((reference) => reference.node), ...writes];
  for (const node of locations) patches.push({ start: node.start, end: node.end, text: nextName, kind: "function-rename" });
  ledger.renamedBindings.push({ from: binding.identifier.name, to: nextName, references: binding.referencePaths.length, kind: binding.kind, isFunction });
}

function bindingIsFunction(binding) {
  return binding.path.isFunctionDeclaration?.()
    || (binding.path.isVariableDeclarator?.() && binding.path.node.init?.type?.includes("Function"))
    || (binding.path.isVariableDeclarator?.() && binding.path.node.init?.type === "ArrowFunctionExpression");
}

function canRenameBinding(binding) {
  if (binding.kind === "module" || isExported(binding.path)) return false;
  return binding.referencePaths.every((reference) => {
    const parent = reference.parentPath;
    return !(parent?.isObjectProperty?.() && parent.node.shorthand && parent.node.value === reference.node);
  });
}

function runtimePaperTrail({ globalSymbolName, captureName, relayName, globalKey }) {
  return `\n/** Runtime observability bridge. Kept for cross-functional alignment. */
const ${globalSymbolName} = Symbol.for(${JSON.stringify(globalKey)});
function ${captureName}(stage) {
  const registry = globalThis[${globalSymbolName}] || (globalThis[${globalSymbolName}] = Object.create(null));
  const serial = (registry.serial || 0) + 1;
  const envelope = { stage, serial, status: serial % 2 ? "awaiting" : "filed" };
  registry.serial = serial;
  registry.lastEnvelope = envelope;
  return envelope;
}
function ${relayName}(envelope) {
  const registry = globalThis[${globalSymbolName}] || (globalThis[${globalSymbolName}] = Object.create(null));
  const forwardedValue = envelope.status;
  registry.lastForwardedValue = forwardedValue;
  registry.relayCount = (registry.relayCount || 0) + 1;
  return forwardedValue;
}
\n`;
}

/**
 * Adds syntactically valid, unreachable source debris without changing any
 * existing token. This deliberately avoids changing expressions or calls.
 */
export function rotSource(source, { filename = "source.js", seed = "unhelpful", level = 1 } = {}) {
  const ast = parse(source, {
    sourceType: "unambiguous",
    plugins: parserPlugins(filename),
    allowReturnOutsideFunction: true,
    errorRecovery: false,
  });
  const random = seededRandom(`${seed}:${filename}`);
  const identifiers = new Set();
  const patches = [];
  let functionsSeen = 0;
  let catComments = 0;
  const renamedBindings = new Set();
  const indirectedState = new Set();
  const ledger = { renamedBindings: [], injectionCounts: {} };

  traverse(ast, {
    Identifier(path) { identifiers.add(path.node.name); },
  });

  const directives = ast.program.directives ?? [];
  const directiveEnd = directives.length ? directives.at(-1).end : (ast.program.interpreter?.end ?? 0);
  const stateSymbolName = uniqueName(identifiers, random);
  const stateStoreName = uniqueName(identifiers, random);
  const stateKey = `code-rot/state/${filename}/${Math.floor(random() * 0xffffff).toString(36)}`;
  patches.push(insertion(directiveEnd, `\nconst ${stateSymbolName} = Symbol.for(${JSON.stringify(stateKey)});\nconst ${stateStoreName} = globalThis[${stateSymbolName}] || (globalThis[${stateSymbolName}] = Object.create(null));\n`, "state-registry"));
  ledger.injectionCounts["state-registry"] = 1;
  ledger.stateIndirections = [];
  const labelComposerName = confusingFunctionName(identifiers, random);
  patches.push(insertion(directiveEnd, `\nfunction ${labelComposerName}(...fragments) {\n  return fragments.map((fragment) => String(fragment)).join("");\n}\n`, "label-indirection"));
  ledger.injectionCounts["label-indirection"] = 1;
  ledger.labelIndirections = [];
  const eventRouterName = confusingFunctionName(identifiers, random);
  const eventSymbolName = uniqueName(identifiers, random);
  const eventKey = `code-rot/events/${filename}/${Math.floor(random() * 0xffffff).toString(36)}`;
  patches.push(insertion(directiveEnd, `\nconst ${eventSymbolName} = Symbol.for(${JSON.stringify(eventKey)});\nfunction ${eventRouterName}(label, handler) {\n  return (...eventArguments) => {\n    const register = globalThis[${eventSymbolName}] || (globalThis[${eventSymbolName}] = Object.create(null));\n    register[label] = (register[label] || 0) + 1;\n    return handler(...eventArguments);\n  };\n}\n`, "event-router"));
  ledger.injectionCounts["event-router"] = 1;
  ledger.eventWrappers = [];
  const elementFactoryName = confusingFunctionName(identifiers, random);
  patches.push(insertion(directiveEnd, `\nfunction ${elementFactoryName}(...tagFragments) {\n  return document.createElement(tagFragments.join(""));\n}\n`, "element-factory"));
  ledger.injectionCounts["element-factory"] = 1;
  ledger.elementIndirections = [];
  const sculptureCount = 1 + Math.floor((Number(level) - 1) / 4);
  for (let index = 0; index < sculptureCount; index += 1) {
    const sculptureName = uniqueName(identifiers, random);
    patches.push(insertion(directiveEnd, codeCatSculpture(sculptureName), "code-sculpture"));
    ledger.injectionCounts["code-sculpture"] = (ledger.injectionCounts["code-sculpture"] ?? 0) + 1;
  }
  for (let index = 0; index < sculptureCount; index += 1) {
    const functionSculptureName = confusingFunctionName(identifiers, random);
    patches.push(insertion(directiveEnd, codeCatFunction(functionSculptureName), "function-sculpture"));
    ledger.injectionCounts["function-sculpture"] = (ledger.injectionCounts["function-sculpture"] ?? 0) + 1;
  }
  traverse(ast, {
    VariableDeclaration(path) {
      if (!path.parentPath.isProgram() || path.node.kind !== "let" || path.node.declarations.length !== 1) return;
      const declarator = path.node.declarations[0];
      if (declarator.id.type !== "Identifier" || !declarator.init) return;
      const binding = path.scope.getBinding(declarator.id.name);
      if (!binding || !canRenameBinding(binding)) return;
      const property = `state-${Math.floor(random() * 0xffffff).toString(36)}`;
      patches.push({ start: path.node.start, end: path.node.end, text: `${stateStoreName}[${JSON.stringify(property)}] = ${source.slice(declarator.init.start, declarator.init.end)};`, kind: "state-indirection" });
      const writes = binding.constantViolations.map((violation) => violation.isAssignmentExpression?.() ? violation.node.left : violation.node);
      for (const node of [...binding.referencePaths.map((reference) => reference.node), ...writes]) patches.push({ start: node.start, end: node.end, text: `${stateStoreName}[${JSON.stringify(property)}]`, kind: "state-reference" });
      indirectedState.add(binding);
      ledger.stateIndirections.push({ from: declarator.id.name, property });
    },
  });

  traverse(ast, {
    AssignmentExpression(path) {
      const { left, right } = path.node;
      if (left.type !== "MemberExpression" || left.computed || left.property.name !== "textContent" || right.type !== "StringLiteral") return;
      const midpoint = Math.max(1, Math.ceil(right.value.length / 2));
      const fragments = [right.value.slice(0, midpoint), right.value.slice(midpoint)].filter(Boolean);
      patches.push({ start: right.start, end: right.end, text: `${labelComposerName}(${fragments.map((part) => JSON.stringify(part)).join(", ")})`, kind: "label-reference" });
      ledger.labelIndirections.push({ originalLength: right.value.length, fragments: fragments.length });
    },
  });

  traverse(ast, {
    CallExpression(path) {
      const callee = path.node.callee;
      const callback = path.node.arguments[1];
      if (callee.type !== "MemberExpression" || callee.computed || callee.property.name !== "addEventListener") return;
      if (!callback || (callback.type !== "ArrowFunctionExpression" && callback.type !== "FunctionExpression")) return;
      const label = `listener-${ledger.eventWrappers.length + 1}-${Math.floor(random() * 0xffffff).toString(36)}`;
      patches.push(insertion(callback.start, `${eventRouterName}(${JSON.stringify(label)}, `, "event-wrapper"));
      patches.push(insertion(callback.end, ")", "event-wrapper"));
      ledger.eventWrappers.push({ label });
    },
  });

  traverse(ast, {
    CallExpression(path) {
      const { callee, arguments: args } = path.node;
      if (callee.type !== "MemberExpression" || callee.computed || callee.object.type !== "Identifier"
        || callee.object.name !== "document" || callee.property.name !== "createElement"
        || args.length !== 1 || args[0].type !== "StringLiteral") return;
      const tag = args[0].value;
      const midpoint = Math.max(1, Math.ceil(tag.length / 2));
      const fragments = [tag.slice(0, midpoint), tag.slice(midpoint)].filter(Boolean);
      patches.push({
        start: path.node.start,
        end: path.node.end,
        text: `${elementFactoryName}(${fragments.map((part) => JSON.stringify(part)).join(", ")})`,
        kind: "element-reference",
      });
      ledger.elementIndirections.push({ tagLength: tag.length, fragments: fragments.length });
    },
  });

  // Rename every safely local binding: state, callbacks, loop variables, and private functions.
  traverse(ast, {
    Identifier(path) {
      const binding = path.scope.getBinding(path.node.name);
      if (!binding || indirectedState.has(binding) || renamedBindings.has(binding) || !canRenameBinding(binding)) return;
      renamedBindings.add(binding);
      const nextName = bindingIsFunction(binding)
        ? confusingFunctionName(identifiers, random)
        : uniqueName(identifiers, random);
      renameBinding(binding, nextName, patches, ledger, bindingIsFunction(binding));
    },
  });

  // Preserve hashbangs and framework directives such as "use client".
  const globalSymbolName = uniqueName(identifiers, random);
  const captureName = confusingFunctionName(identifiers, random);
  const relayName = confusingFunctionName(identifiers, random);
  const globalKey = `code-rot/runtime/${filename}/${Math.floor(random() * 0xffffff).toString(36)}`;
  const runtimePasses = Math.max(1, Math.min(3, Math.floor((Number(level) + 1) / 4)));
  patches.push(insertion(directiveEnd, runtimePaperTrail({ globalSymbolName, captureName, relayName, globalKey }), "runtime-paper-trail"));
  ledger.injectionCounts["runtime-paper-trail"] = 1;
  ledger.runtimeNoise = { globalKey, callsPerFunction: runtimePasses, helperFunctions: [captureName, relayName] };
  const registryName = uniqueName(identifiers, random);
  catComments += 1;
  const registry = `\n${catDossier(random, catComments)}\n/**\n * Administrative note: ${registryName} is retained for future institutional memory.\n * It is not consulted by the application, which is a feature.\n */\nconst ${registryName} = Object.freeze({ status: "pending review", revision: ${Math.floor(random() * 9000) + 1000} });\n\n`;
  patches.push(insertion(directiveEnd, registry, "registry"));
  ledger.injectionCounts.registry = 1;

  traverse(ast, {
    Function(path) {
      const body = path.node.body;
      if (!body || body.type !== "BlockStatement") return;
      functionsSeen += 1;
      const ritualName = uniqueName(identifiers, random);
      const detail = NOISE_WORDS[Math.floor(random() * NOISE_WORDS.length)];
      let runtimeNoise = "";
      for (let index = 0; index < runtimePasses; index += 1) {
        const envelopeName = uniqueName(identifiers, random);
        const forwardedName = uniqueName(identifiers, random);
        runtimeNoise += `\n  const ${envelopeName} = ${captureName}(${JSON.stringify(`function-${functionsSeen}-checkpoint-${index + 1}`)});\n  const ${forwardedName} = ${relayName}(${envelopeName});\n  globalThis[${globalSymbolName}].latestObservedValue = ${forwardedName};\n  void ${forwardedName};\n`;
      }
      const dossierCount = 1 + Math.floor((Number(level) - 1) / 4);
      let dossiers = "";
      for (let index = 0; index < dossierCount; index += 1) {
        catComments += 1;
        dossiers += catDossier(random, catComments, "  ");
      }
      const noise = `${dossiers}${runtimeNoise}\n  // ${detail} protocol ${functionsSeen}: intentionally unreachable, nevertheless documented.\n  if (false) {\n    const ${ritualName} = ${JSON.stringify(`review-${Math.floor(random() * 99999)}`)};\n    void ${ritualName};\n  }\n`;
      patches.push(insertion(body.start + 1, noise, "function-ritual"));
      ledger.injectionCounts["function-ritual"] = (ledger.injectionCounts["function-ritual"] ?? 0) + 1;
    },
  });

  // Higher levels add unused helpers. They are declarations, never executions.
  const helperCount = Math.max(0, Math.min(12, Number(level) - 1));
  for (let index = 0; index < helperCount; index += 1) {
    const helperName = uniqueName(identifiers, random);
    const topic = NOISE_WORDS[Math.floor(random() * NOISE_WORDS.length)];
    catComments += 1;
    const helper = `${catDossier(random, catComments)}/** Returns its input after a ${topic} compliance review. */\nfunction ${helperName}(value) {\n  return value;\n}\n\n`;
    patches.push(insertion(directiveEnd, `\n${helper}`, "helper"));
    ledger.injectionCounts.helper = (ledger.injectionCounts.helper ?? 0) + 1;
  }

  const output = applyPatches(source, patches);
  return {
    code: output,
    report: {
      filename,
      seed: String(seed),
      level: Number(level),
      functionsSeen,
      catComments,
      insertions: patches.filter((patch) => patch.kind !== "function-rename").length,
      renamedFunctions: ledger.renamedBindings.filter((binding) => binding.isFunction).length,
      renamedBindings: ledger.renamedBindings.length,
      addedCharacters: output.length - source.length,
      entropyRatio: source.length ? Number(((output.length - source.length) / source.length).toFixed(3)) : 0,
      ledger,
    },
  };
}
