# Graph Report - donatello  (2026-09-01)

## Corpus Check
- Corpus is ~3,500 words - fits in a single context window. You may not need a graph.

## Summary
- 105 nodes · 149 edges · 9 communities (7 shown, 1 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 1 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Community 0
- Community 1
- Community 2
- Community 3
- Community 4
- Community 5
- Community 6
- Community 7

## God Nodes (most connected - your core abstractions)
1. `DonatelloSocketClient` - 9 edges
2. `startDonatelloTracking()` - 8 edges
3. `permissions` - 7 edges
4. `compilerOptions` - 7 edges
5. `stopDonatelloTracking()` - 6 edges
6. `processNewDonations()` - 5 edges
7. `PLATFORM` - 4 edges
8. `pushDonation()` - 4 edges
9. `DonatelloApi` - 4 edges
10. `notifyConnectionStatus()` - 4 edges

## Surprising Connections (you probably didn't know these)
- `processNewDonations()` --calls--> `pushDonation()`  [EXTRACTED]
  src/tracking.ts → src/dashboard-feed.ts
- `startDonatelloTracking()` --calls--> `DonatelloSocketClient`  [EXTRACTED]
  src/tracking.ts → src/socket-client.ts
- `RegenerateConfig()` --calls--> `startDonatelloTracking()`  [EXTRACTED]
  src/config.ts → src/tracking.ts
- `RegenerateConfig()` --calls--> `stopDonatelloTracking()`  [EXTRACTED]
  src/config.ts → src/tracking.ts
- `processNewDonations()` --calls--> `mergeDonatelloParams()`  [EXTRACTED]
  src/tracking.ts → src/params.ts

## Import Cycles
- None detected.

## Communities (9 total, 1 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.09
Nodes (21): app_version, author, description, en, ru, uk, icon, id (+13 more)

### Community 1 - "Community 1"
Cohesion: 0.18
Nodes (13): DONATELLO_BASE, DONATES_PAGE_SIZE, HANDSHAKE_TIMEOUT_MS, POLL_INTERVAL_MS, RECONNECT_DELAY_MS, SOCKET_URL, DonatelloDonation, pushDonation() (+5 more)

### Community 2 - "Community 2"
Cohesion: 0.13
Nodes (14): description, devDependencies, esbuild, @rocketman-streamkit/types, typescript, esbuild, name, private (+6 more)

### Community 3 - "Community 3"
Cohesion: 0.13
Nodes (14): dist, ES2020, node_modules, @rocketman-streamkit/types/addon.d.ts, ./src/**/*.ts, compilerOptions, lib, noEmit (+6 more)

### Community 4 - "Community 4"
Cohesion: 0.38
Nodes (9): RegenerateConfig(), API_KEY_URL, mergeDonatelloParams(), notifyConnectionStatus(), processNewDonations(), startDonatelloTracking(), startPolling(), stopDonatelloTracking() (+1 more)

### Community 5 - "Community 5"
Cohesion: 0.25
Nodes (5): PLATFORM, ConnectionNotifyState, PLATFORM_NAME, CURRENCY_OPTIONS, registerDonatelloOverlayTriggers()

### Community 7 - "Community 7"
Cohesion: 0.40
Nodes (4): dist, manifest, root, src

## Knowledge Gaps
- **46 isolated node(s):** `id`, `en`, `ru`, `uk`, `en` (+41 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 50 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `DonatelloSocketClient` connect `Community 6` to `Community 1`, `Community 4`?**
  _High betweenness centrality (0.045) - this node is a cross-community bridge._
- **What connects `id`, `en`, `ru` to the rest of the system?**
  _46 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.09090909090909091 - nodes in this community are weakly interconnected._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.13333333333333333 - nodes in this community are weakly interconnected._
- **Should `Community 3` be split into smaller, more focused modules?**
  _Cohesion score 0.13333333333333333 - nodes in this community are weakly interconnected._