<div align="center">
  <img src="./icon.svg" width="100" height="100" alt="FlClash Scripts">
  <h1>FlClash Scripts</h1>
</div>

<p align="center">简体中文 | <a href="./README.en.md">English</a></p>

面向新版 FlClash（Concord 内核）的订阅增强脚本，配置至客户端扩展入口即可自动完成节点清洗、地区分组、智能选优与配置修复。提供极简版与个人自用版两个版本：极简版不注入任何分流规则，订阅自带规则原样生效；个人自用版额外内置分流规则并接管系统字段。两版共享同一套核心逻辑，改动同步演进。

## 安装

装好新版 FlClash（需支持 Concord 内核 `smart` 策略组）后，打开 `FlClash → 配置 → 选中你的订阅 → 扩展`（旧版本为 `覆写 / 脚本`）。

### 方式一：通过 URL 导入（推荐，方便后续更新）

复制下方任意一个脚本链接填入并保存，再更新一次订阅（或重启内核）即可生效。

**极简版（公开推荐）：**

```text
https://raw.githubusercontent.com/teressalodas/FlClash-Scripts/main/scripts-lite.js
```

**个人自用版：**

```text
https://raw.githubusercontent.com/teressalodas/FlClash-Scripts/main/scripts-personal.js
```

### 方式二：手动粘贴

打开 **[极简版脚本](https://raw.githubusercontent.com/teressalodas/FlClash-Scripts/main/scripts-lite.js)** 或 **[个人自用版脚本](https://raw.githubusercontent.com/teressalodas/FlClash-Scripts/main/scripts-personal.js)**，将全文粘贴进去保存（适合需要自行调整顶部 `options` 开关的场景）。

> 脚本会重建整个 `proxy-groups`，首次使用前建议备份订阅配置。若此前已使用旧版脚本并开启了选择记忆，更新后可在「节点选择」中手动点一次首项「自动容灾」以启用跨区故障转移。

## 文件

| 文件 | 用途 |
| --- | --- |
| `scripts-lite.js` | 极简版（公开推荐）：只整理节点、智能分组与修复配置错误，不注入任何分流规则 |
| `scripts-personal.js` | 个人自用版：作者个人使用，与公开版共享核心逻辑，额外内置分流规则并接管 DNS 等系统字段 |
| `tools/` | 维护者工具：行为断言测试 |

## 功能

`scripts-lite.js` 提供以下能力：

- **节点清洗与优化**：剔除名称含广告、营销等关键词的节点（可选过滤高倍率节点）；自动清理失效的链式代理（`dialer-proxy`）；同名节点自动去重保留；为未设置指纹的 TLS 加密节点自动补全 `chrome` 指纹（`client-fingerprint`）。
- **地区分组与智能选优**：按地区将节点划分为 **美国 / 日本 / 狮城 / 香港 / 台湾 / 其他**，并保留「手动选择」组。默认启用 Concord 内核 `smart` 智能选优（自动池默认避开高倍率与不支持 UDP 的节点，筛空时自动回退）；也可在顶部 `options` 中关闭 `autoSelect` 切回手动选择。
- **跨区自动容灾**：在「节点选择」顶部内置隐藏的「自动容灾」组（`fallback` 模式），平时锁死首选地区不跨区乱跳，仅在当前地区节点全部不可用时按顺序自动顺延切换。
- **配置修复**：剔除引用未声明规则集的失效规则，将旧策略组目标自动映射至新分组，避免整个配置加载失败；无有效节点时直接报错，不生成空配置。
- **规则中立**：不注入任何分流规则，订阅自带的规则原样保留并生效。

`scripts-personal.js` 在前述能力之外，额外提供：

- **内置分流规则**：集成去广告、HTTPDNS 拦截、海外 QUIC 拦截、远程桌面端口直连，以及 AI / Telegram / Google / 微软 / 国内分流规则集。
- **固定 IP 防验证**：内置隐藏的「固定节点」组（按 IP 纯净度排序：家宽/原生 > 亚太 > 美国 > 其他 > 香港，高倍率垫底），默认承接 `linux.do` 流量，避免因节点波动反复触发人机验证。
- **系统字段接管**：统一配置纯 IP DoH + Fake-IP DNS、`hosts`、`ntp`、`sniffer`、选择记忆持久化（`profile`）、`keep-alive`、`strict` 进程匹配及 TUN 模式 BBR 拥塞控制。

该版本为作者个人使用，请按需选用。

## 隐私

- 脚本只在你自己的 FlClash 客户端内运行，不发起网络请求。
- 不读取、不收集、不上传任何订阅、节点或流量数据。
- 订阅配置与节点列表只存在于你的本地客户端配置中。

## 关于

- 脚本默认使用 Concord 内核专有的 `smart` 策略组；若在不支持 `smart` 的旧版 Mihomo 内核中使用，请将顶部 `options.autoSelect` 改为 `false`。
- 脚本通过客户端的扩展 / 覆写机制注入，FlClash 更新可能导致行为变化，请关注仓库更新。
- 本仓库与 FlClash 官方无关，规则语法与字段以对应内核文档为准。

## 许可证

本项目基于 [Apache License 2.0](./LICENSE) 开源。
