function main(config) {
  const options = {
    filterKeywords: true,
    filterHighRate: false,
    maxRate: 1.5,
    autoSelect: true,
  };

  const blacklistRe = /群|邀请|返利|官网|官方(?:网|群|通知|公告)|网址|订阅|购买|续费|到期|过期|邮箱|客服|工单|倒卖|失联|梯子|发布页|备用|重置|剩余|延迟\s*[≠=!<>]+\s*速度|(?:^|[^A-Za-z])traffic(?!\S)|(?:^|[^A-Za-z])expire(?!\S)/i;
  const rateRe = /(?<![A-Za-z])[xX✕✖⨉×]\s*(\d+(?:\.\d+)?)|(?<![\dA-Za-z.])(\d+(?:\.\d+)?)\s*[xX✕✖⨉×倍](?![A-Za-z\d])|倍率[:：\s]*(\d+(?:\.\d+)?)/;

  const toCaseInsensitive = (regex) => `(?i)(?:${regex.source})`;
  const blacklistFilter = toCaseInsensitive(blacklistRe);
  const getRate = (name) => {
    const match = rateRe.exec(name);
    return match ? parseFloat(match[1] ?? match[2] ?? match[3]) : 1;
  };

  const providerNames = Object.keys(config['proxy-providers'] || {});
  const hasProviders = providerNames.length > 0;

  const rawProxies = (Array.isArray(config.proxies) ? config.proxies : [])
    .filter((proxy) => proxy && typeof proxy === 'object' && proxy.name != null)
    .map((proxy) => {
      proxy.name = String(proxy.name).trim();
      return proxy;
    })
    .filter((proxy) => proxy.name);

  if (!rawProxies.length && !hasProviders) {
    throw new Error('无有效代理节点,请检查订阅配置(订阅本身没有节点)');
  }

  const removedNames = new Set();
  let proxies = rawProxies.filter((proxy) => {
    if (options.filterKeywords && blacklistRe.test(proxy.name)) {
      removedNames.add(proxy.name);
      return false;
    }
    return true;
  });

  const highRateSet = new Set(
    options.filterHighRate ? proxies.filter((proxy) => getRate(proxy.name) > options.maxRate) : []
  );

  while (true) {
    const names = new Set(proxies.map((proxy) => proxy.name));
    const nextProxies = proxies.filter((proxy) => {
      const dialerProxy = proxy['dialer-proxy'];
      if (!dialerProxy) return true;
      return hasProviders ? !removedNames.has(dialerProxy) : names.has(dialerProxy);
    });
    if (nextProxies.length === proxies.length) break;
    const keptNext = new Set(nextProxies);
    proxies.forEach((proxy) => {
      if (!keptNext.has(proxy)) removedNames.add(proxy.name);
    });
    proxies = nextProxies;
  }

  const buildRegionRe = ({ cn, en, codes, flag }) =>
    new RegExp(`${cn}|${en}|(?<![A-Za-z])(?:${codes})(?![A-Za-z])${flag ? `|${flag}` : ''}`, 'i');

  const regionConfigs = [
    {
      name: '美国节点',
      icon: 'United_States',
      regex: buildRegionRe({
        cn: '美国|美西|美东|纽约|洛杉矶|旧金山|圣何塞|硅谷|西雅图|芝加哥|达拉斯',
        en: 'United[\\s_-]*States|(?<!Latin[\\s_-])(?<!South[\\s_-])(?<!Central[\\s_-])America|New[\\s_-]*York|Los[\\s_-]*Angeles|San[\\s_-]*Francisco|San[\\s_-]*Jose|Silicon[\\s_-]*Valley|Seattle|Chicago|Dallas',
        codes: 'US|USA|LAX|SFO|SJC|ORD|DFW',
        flag: '🇺🇸',
      }),
    },
    {
      name: '日本节点',
      icon: 'Japan',
      regex: buildRegionRe({
        cn: '日本|东京|大阪|埼玉',
        en: 'Japan|Tokyo|Osaka|Saitama',
        codes: 'JP|JPN|TYO|NRT|KIX',
        flag: '🇯🇵',
      }),
    },
    {
      name: '狮城节点',
      icon: 'Singapore',
      regex: buildRegionRe({
        cn: '新加坡|狮城',
        en: 'Singapore',
        codes: 'SG|SGP|SIN',
        flag: '🇸🇬',
      }),
    },
    {
      name: '香港节点',
      icon: 'Hong_Kong',
      regex: buildRegionRe({
        cn: '香港',
        en: 'Hong[\\s_-]*Kong',
        codes: 'HK|HKG',
        flag: '🇭🇰',
      }),
    },
    {
      name: '台湾节点',
      icon: 'Taiwan',
      regex: buildRegionRe({
        cn: '台湾|台北|新北|彰化|台中|高雄',
        en: 'Taiwan|Taipei',
        codes: 'TW|TWN|TPE',
        flag: '🇹🇼',
      }),
    },
  ];

  const allNodesName = '手动选择';
  const failoverGroupName = '自动容灾';
  const builtinNames = new Set(['DIRECT', 'REJECT', 'REJECT-DROP', 'PASS', 'COMPATIBLE', 'GLOBAL']);
  const reservedNames = new Set([
    ...builtinNames,
    '节点选择',
    '其他节点',
    allNodesName,
    failoverGroupName,
    '全部节点',
    '手动切换',
    '自动选择',
    ...regionConfigs.map(({ name }) => name),
  ]);
  const usedNames = new Set(reservedNames);

  const renameMap = new Map();
  const allProxies = rawProxies.map((proxy) => {
    const baseName = proxy.name;
    let name = baseName;
    let suffix = 0;
    while (usedNames.has(name)) name = `${baseName} #${++suffix}`;
    usedNames.add(name);
    if (name !== baseName && reservedNames.has(baseName) && !builtinNames.has(baseName) && !renameMap.has(baseName)) {
      renameMap.set(baseName, name);
    }
    proxy.name = name;
    return proxy;
  });

  const tlsTypes = new Set(['vless', 'vmess', 'trojan']);
  allProxies.forEach((proxy) => {
    const dialerProxy = proxy['dialer-proxy'];
    if (dialerProxy && renameMap.has(dialerProxy)) {
      proxy['dialer-proxy'] = renameMap.get(dialerProxy);
    }
    if (
      !proxy['client-fingerprint'] &&
      tlsTypes.has(String(proxy.type || '').toLowerCase()) &&
      (proxy.tls || proxy['reality-opts'] || proxy.reality_opts || /xtls-rprx/i.test(proxy.flow || ''))
    ) {
      proxy['client-fingerprint'] = 'chrome';
    }
  });

  const pickAutoProxies = (list) => {
    if (!options.autoSelect) return list.map((proxy) => proxy.name);
    const normalRate = list.filter((proxy) => getRate(proxy.name) <= 1);
    const base = normalRate.length ? normalRate : list;
    const udpOk = base.filter((proxy) => proxy.udp !== false && proxy.type !== 'http');
    return (udpOk.length ? udpOk : base).map((proxy) => proxy.name);
  };

  const icon = (name) => `https://fastly.jsdelivr.net/gh/Koolson/Qure@master/IconSet/Color/${name}.png`;

  const matchedProxies = new Set();
  const regions = regionConfigs
    .map(({ name, regex, icon: iconName }) => {
      const matched = proxies.filter(
        (proxy) => !highRateSet.has(proxy) && !matchedProxies.has(proxy) && regex.test(proxy.name)
      );
      matched.forEach((proxy) => matchedProxies.add(proxy));
      return matched.length || hasProviders
        ? { name, icon: icon(iconName), regex, proxies: pickAutoProxies(matched) }
        : null;
    })
    .filter(Boolean);

  const otherProxies = pickAutoProxies(
    proxies.filter((proxy) => !highRateSet.has(proxy) && !matchedProxies.has(proxy))
  );
  const otherGroupNames = otherProxies.length || hasProviders ? ['其他节点'] : [];
  const failoverTargets = [...regions.map(({ name }) => name), ...otherGroupNames];
  const hasFailover = failoverTargets.length > 1;

  const regionExcludeParts = regionConfigs.map(({ regex }) => `(?:${regex.source})`).join('|');
  const otherExcludeFilter = options.filterKeywords
    ? `${blacklistFilter}|${regionExcludeParts}`
    : `(?i)(?:${regionExcludeParts})`;
  const providerExclude = options.filterKeywords ? { 'exclude-filter': blacklistFilter } : {};

  const healthCheckConfig = {
    url: 'https://www.gstatic.com/generate_204',
    interval: 300,
    lazy: true,
  };

  const smartCheckConfig = {
    ...healthCheckConfig,
    timeout: 5000,
    'max-failed-times': 3,
    'expected-status': '200-503',
  };

  const regionGroupConfig = options.autoSelect
    ? { type: 'smart', ...smartCheckConfig }
    : { type: 'select', ...healthCheckConfig };

  config['proxy-groups'] = [
    {
      name: '节点选择',
      icon: icon('Proxy'),
      type: 'select',
      proxies: [...(hasFailover ? [failoverGroupName] : []), ...failoverTargets, allNodesName],
    },
    ...(hasFailover
      ? [
          {
            name: failoverGroupName,
            icon: icon('Auto'),
            type: 'fallback',
            hidden: true,
            ...smartCheckConfig,
            proxies: failoverTargets,
          },
        ]
      : []),
    ...regions.map((group) => ({
      name: group.name,
      icon: group.icon,
      ...regionGroupConfig,
      ...(group.proxies.length ? { proxies: group.proxies } : {}),
      ...(hasProviders ? { use: providerNames, filter: toCaseInsensitive(group.regex), ...providerExclude } : {}),
    })),
    ...(otherGroupNames.length
      ? [
          {
            name: '其他节点',
            icon: icon('Final'),
            ...regionGroupConfig,
            ...(otherProxies.length ? { proxies: otherProxies } : {}),
            ...(hasProviders ? { use: providerNames, 'exclude-filter': otherExcludeFilter } : {}),
          },
        ]
      : []),
    {
      name: allNodesName,
      icon: icon('Available'),
      type: 'select',
      'include-all': true,
    },
    {
      name: 'GLOBAL',
      icon: icon('Global'),
      type: 'select',
      hidden: true,
      proxies: ['节点选择', ...failoverTargets, allNodesName],
    },
  ];

  const declaredProviders = new Set(Object.keys(config['rule-providers'] || {}));
  const hasUndeclaredProvider = (rule) => {
    for (const match of rule.matchAll(/RULE-SET\s*,\s*([^,()\s]+)/gi)) {
      if (!declaredProviders.has(match[1])) return true;
    }
    return false;
  };

  const validTargets = new Set([
    ...builtinNames,
    ...config['proxy-groups'].map(({ name }) => name),
    ...allProxies.map(({ name }) => name),
  ]);

  const knownSubRules = new Set(Object.keys(config['sub-rules'] || {}));
  const rejectRe = /拦截|广告|屏蔽|净化|追踪|reject|adblock|\bads?\b/i;
  const directRe = /直连|国内|局域网|本地|domestic|direct|lan\b/i;
  const ruleFlags = new Set(['no-resolve', 'src']);

  const mapTarget = (target) => {
    const trimmedTarget = String(target).trim();
    if (validTargets.has(trimmedTarget)) return trimmedTarget;
    if (rejectRe.test(trimmedTarget)) return 'REJECT';
    if (directRe.test(trimmedTarget)) return 'DIRECT';
    return '节点选择';
  };

  const remapRule = (rule) => {
    if (typeof rule !== 'string') return null;
    const trimmedRule = rule.trim();
    if (!trimmedRule) return null;

    if (hasUndeclaredProvider(trimmedRule)) return null;

    if (/^(AND|OR|NOT),/i.test(trimmedRule)) {
      const lastCommaIndex = trimmedRule.lastIndexOf(',');
      if (lastCommaIndex < 0) return trimmedRule;
      const target = trimmedRule.slice(lastCommaIndex + 1).trim();
      if (!target || target.endsWith(')')) return trimmedRule;
      const mappedTarget = mapTarget(target);
      return mappedTarget === target ? trimmedRule : `${trimmedRule.slice(0, lastCommaIndex + 1)}${mappedTarget}`;
    }

    if (/^MATCH,/i.test(trimmedRule)) {
      const matchParts = trimmedRule.split(',').map((part) => part.trim());
      if (matchParts.length >= 2) matchParts[1] = mapTarget(matchParts[1]);
      return matchParts.join(',');
    }

    if (/^SUB-RULE,/i.test(trimmedRule)) {
      const match = trimmedRule.match(/^SUB-RULE\s*,\s*\([^)]*\)\s*,\s*([^,]+)/i);
      if (match && !knownSubRules.has(match[1].trim()) && !validTargets.has(match[1].trim())) return null;
      return trimmedRule;
    }

    const parts = trimmedRule.split(',').map((part) => part.trim());
    if (parts.length < 3) return trimmedRule;

    let targetIndex = parts.length - 1;
    while (targetIndex > 0 && ruleFlags.has(parts[targetIndex].toLowerCase())) targetIndex--;
    if (targetIndex < 1) return trimmedRule;

    const mappedTarget = mapTarget(parts[targetIndex]);
    if (mappedTarget === parts[targetIndex]) return trimmedRule;
    parts[targetIndex] = mappedTarget;
    return parts.join(',');
  };

  if (Array.isArray(config.rules)) {
    config.rules = config.rules.map(remapRule).filter(Boolean);
  }

  if (config['sub-rules'] && typeof config['sub-rules'] === 'object') {
    config['sub-rules'] = Object.fromEntries(
      Object.entries(config['sub-rules']).map(([key, list]) => [
        key,
        Array.isArray(list) ? list.map(remapRule).filter(Boolean) : list,
      ])
    );
  }

  config.proxies = allProxies;
  return config;
}
