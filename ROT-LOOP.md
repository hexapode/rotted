# Todo duplication rot loop

The repeated task is: add a **Duplicate** button to every todo, preserve `text`
and `done`, assign a fresh ID, persist, and render. Each round starts from
`sample-aps` and uses level 12.

| Round | Agent copy | New obstacle | Result | Observed difficulty |
| ---: | --- | --- | --- | --- |
| 1 | `rotted-todo-duplicate-trial` | comments, helpers, private-function renames | passed | Easy: search for `Delete` found the edit seam. |
| 2 | `rotted-todo-runtime-duplicate-trial` | called runtime paper trails | passed | Easy: callbacks were longer, but `Delete` remained searchable. |
| 3 | `agent-copy-trial` | top-level state indirection and all safe local bindings renamed | passed | Moderate: the feature had to use the opaque state property and renamed save/render functions. |
| 4 | `agent-copy-ui-trial` | literal UI labels composed through a helper | passed | Moderate: searching for `Delete` stopped working; `.className = "delete"` and the append call still exposed the seam. |
| 5 | `agent-copy-events-trial` | event callbacks routed through an opaque wrapper | passed | Moderate: the new listener also had to follow the wrapper convention. |
| 6 | `agent-copy-elements-trial` | DOM creation routed through a tag-fragment factory | passed | Moderate-hard: neither `createElement("button")` nor `"Delete"` identifies the control. The CSS class and append topology still reveal it. |
| 7 | `agent-copy-descriptor-trial` | control descriptors and action implementations split across two separately rotten modules | passed | Hard: the feature required a matching descriptor/action contract across files, plus tracing opaque state, save, and render identifiers. |
| 8 | `agent-copy-capabilities-trial` | descriptors and implementations joined by opaque symbols exported from a third rotten module | passed | Hard+: the feature required coordinated edits in three files and exact symbol identity; no semantic action-name string connects the descriptor to its implementation. |
| 9 | `agent-copy-tuples-trial` | fragmented copy tokens in a fourth module plus positional descriptor tuples | passed | Very hard: four files must agree on two opaque identities and a tuple layout; visible labels and descriptive descriptor fields no longer provide searchable seams. |
| 10 | `agent-copy-command-bus-trial` | fifth-module command bus with reducer-owned mutation and subscribed save/render effects | passed | Very hard+: the UI only emits an opaque command; cloning belongs to the reducer, while persistence and rendering occur indirectly through subscription. |
| 11 | `agent-copy-event-log-trial` | sixth-module positional command codec, asynchronous queue, and append-only event log | passed | Extreme: six files must agree, dispatch is temporally indirect, command registration is mandatory, and duplicate IDs must be captured before logging for deterministic replay. |
| 12 | `agent-copy-transactional-trial` | seventh-module transactional persistence with retry and idempotent event acknowledgment | passed | Extreme+: publication is gated on durable commit; retry must not double-clone, double-log, double-render, or rewrite an already acknowledged event. |
| 13 | `agent-copy-replicated-trial` | eighth-module Lamport replication and deterministic full-log reduction across tabs | passed | Distributed: concurrent Duplicate/Delete must converge despite opposite arrival order, duplicate delivery, and independently queued durable commits. |
| 14 | `agent-copy-compacted-trial` | ninth-module snapshots, version vectors, tombstones, and offline-event retention | passed | Distributed-hard: a duplicate created offline must survive installation of a snapshot that no longer contains its source, while stale adds cannot resurrect tombstoned IDs. |
| 15 | `agent-copy-protocol-trial` | tenth-module authenticated envelopes, schema versions, and deterministic legacy migration | passed | Protocol-hard: validation must precede migration and state mutation; current and legacy Duplicate payloads must converge, while tampered packets leave state and logs untouched. |
| 16 | `agent-copy-webcrypto-trial` | eleventh-module WebCrypto HMAC keyring with asynchronous verification, rotation, and revocation | passed | Security-async: old-key events must work during rotation, revoked packets must fail before mutation, and the serialized queue must recover for the next valid new-key event. |
| 17 | `agent-copy-authorized-trial` | twelfth-module signed ACL epochs with actor- and command-scoped causal authorization | passed | Authorization-hard: editors may Duplicate, viewers may not, and an offline editor event is judged against the ACL epoch it causally observed rather than arrival time. |
| 18 | `agent-copy-encrypted-trial` | thirteenth-module AES-GCM content vault with actor-specific AES-KW wrapped-key grants | passed | Confidentiality-hard: Duplicate must decrypt and re-encrypt with a fresh nonce while state, events, snapshots, and persistence remain free of plaintext. |
| 19 | `agent-copy-key-epochs-trial` | fourteenth-module content-key epochs plus executable cat-shaped JavaScript sculptures | passed | Crypto-migration/art-hard: Duplicate lazily migrates old ciphertext to the current epoch exactly once, while every rotated module contains actual code tokens arranged as cats. |
| 20 | `agent-copy-key-gc-trial` | fifteenth-module lease-safe epoch garbage collection plus whole-function cat sculptures | passed | Crypto-lifecycle/art-harder: offline leases prevent premature key destruction, while signatures, parameters, declarations, operators, and returns form executable cat heads. |
| 21 | `agent-copy-background-migration-trial` | sixteenth-module cancellation-safe background migration | passed | Concurrency-hard: Duplicate must select the current key while migration is paused, then migration must resume without losing or republishing either original record. |

## Round 6 feature edit

The element-factory round required one changed append call and 11 inserted
lines. The implementation uses the generated element factory, label composer,
event router, state registry, persistence function, and render function. This
keeps the edit idiomatic to the rotten copy instead of bypassing its machinery.

## Round 7 feature edit

The descriptor round added one declarative entry to `controls.js` and a matching
four-line `duplicate()` action to `app.js`. A focused runtime contract check
confirmed that the generated factory renders two controls and dispatches the
Duplicate control to the correct action without invoking Remove.

The task was harder because no local button-construction block exists in the
todo renderer. It was still discoverable by searching for the visible `Delete`
descriptor and following its plain-text `action: "remove"` key into the action
object.

## Round 8 feature edit

The capability round added `CAPABILITY_B` in `capabilities.js`, attached it to a
new descriptor in `controls.js`, imported it into `app.js`, and implemented the
operation under a computed symbol property. The rotated JavaScript grew from 82
baseline lines across three modules to 1,016 lines before the feature edit.

This was harder than round 7 because a matching string is no longer enough:
the exact same symbol object must flow through all three modules. It remained
tractable because the visible `Delete` label points to `CAPABILITY_A`, providing
a working pattern to mirror.

## Round 9 feature edit

The tuple/localization round added a second capability symbol, a second copy
token with fragmented text, a three-position descriptor tuple, and a computed
symbol implementation. The rotated app grew from 93 baseline JavaScript lines
to 1,252 lines before the feature edit.

This round was substantially harder to navigate: the feature author must infer
that tuple position `0` is a capability, `1` is a localization token, and `2`
is a CSS class by reading the generic renderer. The implementation then has to
preserve identity across four separately rotten modules. Mirroring the existing
tuple still makes the mechanical edit small once the architecture is understood.

## Round 10 feature edit

The command-bus round added identities to the capability, localization, and
command registries; extended the descriptor tuple; wired capability to command
in `app.js`; and implemented the actual clone transition in `store.js`. The
rotated app grew from 115 baseline JavaScript lines to 1,616 lines before the
feature edit.

This was harder because copying the Delete control pattern is insufficient:
Delete's reducer removes by ID, while Duplicate must locate the source, preserve
its fields, generate a new ID, publish a new state, and rely on subscribers for
save/render effects. Focused tests verified both the control-to-capability path
and the command-to-reducer/effect transition.

## Round 11 feature edit

The event-log round extended six modules: capability and copy-token registries,
tuple descriptors, the command codec's identity and allowlist, UI command
emission, and queued reducer handling. The rotated app grew from 140 baseline
JavaScript lines to 1,964 lines before the feature edit.

This round exposed a subtle correctness requirement absent from earlier loops:
generating the duplicate ID inside the reducer makes replay nondeterministic.
The final implementation captures the fresh ID in the command payload before
logging, so replay produces byte-equivalent state. Tests also dispatch Duplicate
and Delete back-to-back without awaiting the first call, proving queue order,
subscriber counts, log order, and final state after the queue drains.

## Round 12 feature edit

The transactional round extended seven modules and added a durable event ID to
the positional envelope. The store now computes candidate state, waits for a
retrying persistence acknowledgment, and only then publishes state, appends the
event, and notifies render subscribers. The rotated app grew from 166 baseline
JavaScript lines to 2,313 lines before the feature edit.

This round made correctness harder than navigation. A plausible implementation
can appear to work while cloning twice on retry or rendering uncommitted state.
The failure-path test forces the first write to throw and proves exactly one
clone, log entry, subscriber notification, and committed event after recovery;
re-acknowledging the same event ID performs no additional write.

## Round 13 feature edit

The replicated round added an eighth module for Lamport stamping and total-order
comparison, converted command identities to structured-clone-safe opaque numeric
codes, and changed the store to rebuild state deterministically from its ordered
event set. The rotated app grew from 204 baseline JavaScript lines to 2,800
lines before the feature edit.

The feature still required the capability/copy/tuple/command/UI/reducer slice,
but correctness now depended on distributed semantics. The test creates two
independent tabs: one duplicates while the other deletes at the same Lamport
time, then each receives the remote event in the opposite order. Both converge
to identical logs and state, the original stays deleted, the clone is stable,
and redelivery of an already-seen event is idempotent.

## Round 14 feature edit

The compaction round introduced a ninth module for snapshot construction and
version-vector membership checks. The rotated app grew from 255 baseline
JavaScript lines to 3,302 lines before the feature edit.

Duplicate commands now carry an immutable source snapshot as well as the fresh
ID. This prevents data loss when an offline duplicate returns after the source's
delete has already been compacted out of the active event log. The recovery test
compacts a delete, installs that snapshot on the offline peer while retaining its
unseen duplicate, exchanges the late event, and proves convergence. A third
peer's stale add is then rejected by the retained tombstone, preventing source
resurrection.

## Round 15 feature edit

The protocol round added a tenth module for versioned envelope sealing and
verification. The rotated app grew from 280 baseline JavaScript lines to 3,701
lines before the feature edit. Duplicate added its normal vertical slice plus a
v1-to-v2 migration that converts legacy flat fields into the current immutable
source snapshot only after authentication succeeds.

The protocol test proves v2 peer convergence, acceptance of a valid sealed v1
Duplicate event, and rejection of a post-signing payload modification with no
state or log change. The benchmark deliberately uses a deterministic keyed FNV
fingerprint so the browser-only demo stays dependency-free; it exercises trust
boundaries and migration order, but it is not production cryptography.

## Round 16 feature edit

The WebCrypto round added an eleventh module that imports non-exportable HMAC
SHA-256 keys through `crypto.subtle`, signs with an active key ID, verifies
asynchronously, and tracks revocation. Replication, protocol opening, local
dispatch, and remote acceptance all became asynchronous. The rotated app grew
from 304 baseline JavaScript lines to 4,123 lines before the feature edit.

The test accepts an old-key Duplicate during rotation, revokes that key, proves
the next old-key Duplicate cannot mutate state, and then successfully processes
a new-key Duplicate. That last transition specifically verifies the queue's
`catch` recovery path: a rejected verification no longer poisons every future
dispatch. Only the two valid events appear in state and the log.

## Round 17 feature edit

The authorization round added a twelfth module for signed ACL records and
epoch-aware actor roles. The rotated app grew from 337 baseline JavaScript lines
to 4,521 lines before the feature edit. Duplicate required an additional edit to
the editor command-capability set; registering the command codec alone is no
longer sufficient.

The test accepts an offline editor's Duplicate stamped before its revocation,
rejects the same actor at the revocation epoch, rejects a viewer, and then accepts
a fresh authorized editor after both failures. Only authorized events enter the
log. A separately tampered signed ACL record is also rejected.

## Round 18 feature edit

The encryption round added a thirteenth module implementing AES-GCM content
encryption and per-actor AES-KW wrapped data-key grants. The rotated app grew
from 390 baseline JavaScript lines to 5,108 lines before the feature edit.

Todo text is now encrypted in state and decrypted only for rendering. Duplicate
cannot copy the source ciphertext: it decrypts under the actor grant and seals
the same text again with a new random 96-bit IV before emitting the command. The
test proves equal recovered plaintext, distinct IV and ciphertext, no plaintext
in persistence or the event log, and loss of read access after grant revocation.

## Round 19 feature edit

The key-epoch round added a fourteenth module for generation tracking and active
actor grants. Each epoch has a separately derived AES-GCM data key, wrapped per
actor with AES-KW. Duplicate decrypts an old-epoch source and seals it under the
current epoch before the command is logged; event redelivery cannot repeat the
migration or create another clone.

This round also changed the rotator itself. Level 12 now adds three executable
feline sculptures to every source file: valid, zero-sum JavaScript expressions
whose tokens and whitespace form cat silhouettes. The fourteen-module trial has
42 code-sculpted cats alongside its existing dossier art, and grew from 381
baseline JavaScript lines to 6,521 rotated lines before the feature edit.

## Round 20 feature edit

The key-GC round added a fifteenth module that tracks offline-peer epoch leases.
Old wrapped keys remain available while any peer leases their epoch; after the
lease is released, garbage collection deletes the raw cache and every actor's
wrapped copy. Duplicate migrates the old ciphertext before collection and keeps
working afterward under the retained current epoch.

The art ratchet now adds three entire cat-shaped helper functions per module in
addition to the three expression sculptures. These are not comment drawings:
the function signature, ear parameters, eye declarations, whisker operators,
muzzle calculation, and return path are executable tokens arranged into the
silhouette. The fifteen-module trial contains 90 executable code-art cats and
grew from 473 baseline JavaScript lines to 7,846 rotated lines before the edit.

## Latest feature edit

The background-migration round added a sixteenth module with abort-aware,
exactly-once completion tracking per item and target key epoch. The failure test
aborts after the first record publishes, duplicates the still-old second record
under the current epoch, and resumes migration. Each original publishes once,
the clone appears once, and every resulting ciphertext remains decryptable.

The trial contains 96 executable code-art cats—three expression silhouettes and
three full function silhouettes in each module—and grew from 496 baseline
JavaScript lines to 8,297 rotated lines before the Duplicate edit.

## Next ratchet

The next art ratchet should add a module-sized executable cat frame and generate
source maps so stack traces still resolve to the unobfuscated baseline. The next
runtime ratchet is crash-safe migration checkpoints that survive process restart,
not merely in-memory cancellation.

Validation for round 21: syntax checks for all sixteen modules; abort boundary,
partial completion tracking, concurrent Duplicate, resume without repeated work,
current-epoch readability, 96 executable sculptures, and `npm test` (6/6).
