<div align="center">
  <img src="./icon.svg" width="100" height="100" alt="FlClash Scripts">
  <h1>FlClash Scripts</h1>
</div>

<p align="center"><a href="./README.md">简体中文</a> | English</p>

Subscription enhancement scripts for the new FlClash (Concord kernel). Add a script to the client's extension entry to automatically handle node cleanup, regional grouping, smart selection, and configuration repair. Two editions are provided: the Lite edition injects no routing rules and preserves your subscription's original rules as-is; the Personal edition additionally bundles built-in routing rules and manages system fields. Both editions share the same core logic and evolve in sync.

## Installation

After installing the new FlClash (with Concord kernel `smart` proxy group support), go to `FlClash → Profiles → Select your subscription → Extensions` (`Override / Script` in older versions).

### Method 1: Import via URL (Recommended for easy updates)

Copy either script URL below, paste it into the extension settings, save, and then update your subscription (or restart the kernel) to apply.

**Lite Edition (Recommended for public use):**

```text
[https://raw.githubusercontent.com/teressalodas/FlClash-Scripts/main/scripts-lite.js](https://raw.githubusercontent.com/teressalodas/FlClash-Scripts/main/scripts-lite.js)
```

**Personal Edition:**

```text
[https://raw.githubusercontent.com/teressalodas/FlClash-Scripts/main/scripts-personal.js](https://raw.githubusercontent.com/teressalodas/FlClash-Scripts/main/scripts-personal.js)
```

### Method 2: Manual Paste

Open the **[Lite Script](https://raw.githubusercontent.com/teressalodas/FlClash-Scripts/main/scripts-lite.js)** or **[Personal Script](https://raw.githubusercontent.com/teressalodas/FlClash-Scripts/main/scripts-personal.js)**, paste the full content, and save (ideal if you want to customize the `options` switches at the top).

> The script rebuilds the entire `proxy-groups` section—back up your subscription profile before first use. If you previously used an older version with selection memory enabled, manually select the first option `自动容灾` (Auto Failover) under `节点选择` (Node Selection) once after updating to activate cross-region failover.

## Files

| File | Description |
| --- | --- |
| `scripts-lite.js` | Lite Edition (Recommended): Organizes nodes, builds smart groups, and repairs config errors without injecting routing rules |
| `scripts-personal.js` | Personal Edition: Used personally by the author; shares the same core logic as Lite, plus built-in routing rules and managed DNS/system fields |
| `tools/` | Maintainer tools: Behavioral assertion tests |

## Features

`scripts-lite.js` provides the following capabilities:

- **Node Cleanup & Optimization**: Filters out nodes with ad/marketing keywords (with optional high-multiplier filtering); automatically cleans up broken chained proxies (`dialer-proxy`); deduplicates nodes with identical names without dropping them; automatically sets `chrome` as `client-fingerprint` for TLS nodes lacking a fingerprint.
- **Regional Grouping & Smart Selection**: Groups nodes by region into **US / Japan / Singapore / Hong Kong / Taiwan / Other**, while keeping a `手动选择` (Manual Select) group. Enables Concord's `smart` group by default (the auto pool excludes high-multiplier and non-UDP nodes, falling back automatically if empty); you can disable `autoSelect` in `options` at the top to switch back to manual selection.
- **Cross-Region Auto Failover**: Adds a hidden `自动容灾` (`fallback`) group at the top of `节点选择`. It stays locked to your preferred region under normal conditions and only fails over sequentially when all nodes in the current region become unavailable.
- **Configuration Repair**: Removes broken rules referencing undeclared rule-providers and remaps legacy proxy group targets to the new groups to prevent config load failures; throws an error directly instead of generating an empty config if no valid nodes exist.
- **Rule Neutrality**: Injects no routing rules—your subscription's built-in rules remain intact and active.

In addition to the above, `scripts-personal.js` includes:

- **Built-in Routing Rules**: Integrates ad-blocking, HTTPDNS blocking, overseas QUIC blocking, direct remote desktop ports, and rule-sets for AI, Telegram, Google, Microsoft, and CN traffic.
- **Fixed IP Anti-CAPTCHA**: Includes a hidden `固定节点` (`fallback`) group ranked by IP cleanliness (Residential/ISP > Asia-Pacific > US > Other > Hong Kong, with high-multiplier nodes ranked last). Routes `linux.do` through it by default to prevent frequent human verification caused by IP switching.
- **Managed System Fields**: Configures pure-IP DoH + Fake-IP DNS, `hosts`, `ntp`, `sniffer`, persistent selection memory (`profile`), `keep-alive`, `strict` process matching, and BBR congestion control in TUN mode.

This edition is tailored for the author's personal use—choose according to your needs.

## Privacy

- The scripts run entirely locally inside your FlClash client and make no network requests.
- No subscription, node, or traffic data is read, collected, or uploaded.
- Your subscription profile and node list remain strictly within your local client configuration.

## About

- By default, the scripts use the `smart` proxy group exclusive to the Concord kernel. If you are using an older Mihomo kernel without `smart` support, set `options.autoSelect` to `false` at the top of the script.
- Because the scripts are injected via the client's extension/override mechanism, FlClash updates may affect behavior—watch this repository for updates.
- This repository is not affiliated with FlClash officially. Rule syntax and fields follow the corresponding kernel documentation.

## License

This project is open-sourced under the [Apache License 2.0](./LICENSE).
