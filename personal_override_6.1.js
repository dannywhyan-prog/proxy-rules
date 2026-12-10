
// Version: 2026.12.10-Personal-v6.1-Stable
// 适用设备: Android 主力机 + iPhone 双持 (FlClash / Mihomo)
// 设计目标: 稳定优先、兼顾速度；国内 App 直连；AI/TikTok 常用非香港地区优先；流媒体允许 QUIC
// 注意: 本脚本会覆盖订阅中的 proxy-groups / rules / rule-providers / dns / tun / sniffer。
// v6.1: 增加节点预检查，避免无有效节点时留下半套覆写配置；TUN 交由客户端管理设备名和地址。

const main = (config) => {
  // ================================================================
  // 0. 节点预检查（必须在修改配置前完成）
  // ================================================================
  const originalProxies = Array.isArray(config["proxies"]) ? config["proxies"] : [];

  const invalidRegex = /(群|邀请|返利|循环|官网|客服|网站|网址|获取|订阅|到期|下次|重置|剩余流量|已用|联系|邮箱|工单|贩卖|通知|倒卖|防止|无法|说明|特别|教程|关注|更新|作者|加入|超时|失联|\b(USE|USED|TOTAL|EXPIRE|EMAIL|Panel|Channel|Traffic)\b|\d{4}-\d{2}-\d{2})/i;

  // 统一去除首尾空格，过滤信息节点，Set 去除重复名称。
  const allProxyNames = [...new Set(originalProxies
    .filter(p => p && typeof p.name === "string")
    .map(p => p.name.trim())
    .filter(name => name && !invalidRegex.test(name) && name !== "DIRECT" && name !== "REJECT"))];

  // 没有可用节点时直接返回原配置，避免部分覆盖。
  if (allProxyNames.length === 0) return config;

  // ================================================================
  // 1. 基础运行参数
  // ================================================================
  config["mixed-port"] = 7890;
  config["mode"] = "rule";
  config["unified-delay"] = true;
  config["tcp-concurrent"] = true;
  config["log-level"] = "error";
  config["ipv6"] = false;
  config["allow-lan"] = false;
  config["find-process-mode"] = "always";
  config["keep-alive-interval"] = 30;
  config["keep-alive-idle"] = 30;

  config["profile"] = {
    "store-selected": true,
    "store-fake-ip": true
  };

  // ================================================================
  // 2. DNS 配置
  // ================================================================
  config["dns"] = {
    "enable": true,
    "listen": "0.0.0.0:1053",
    "prefer-h3": false,
    "ipv6": false,
    "enhanced-mode": "fake-ip",
    "fake-ip-range": "198.18.0.1/16",
    "use-hosts": true,
    "use-system-hosts": true,
    "cache-algorithm": "arc",
    "respect-rules": true,
    "fake-ip-filter": [
      "*.lan", "*.local", "+.localhost", "+.home.arpa",
      "+.ithome.com", "+.ruanmei.com",
      "+.jd.com", "+.360buyimg.com", "+.360buy.com", "+.jcloudcs.com",
      "+.douyin.com", "+.amemv.com", "+.pstatp.com",
      "+.weixin.qq.com", "+.wechat.com", "+.qpic.cn",
      "+.wx.qq.com", "+.qlogo.cn", "+.tenpay.com", "+.wechatpay.cn", "+.servicewechat.com",
      "+.market.xiaomi.com", "+.kspkg.com",
      "localhost.ptlogin2.qq.com",
      "time.*.com", "time.*.gov", "ntp.*.com", "+.pool.ntp.org",
      "+.push.apple.com", "mesu.apple.com", "swscan.apple.com",
      "captive.apple.com", "connectivitycheck.gstatic.com",
      "connectivitycheck.android.com", "www.msftconnecttest.com", "www.msftncsi.com"
    ],
    "default-nameserver": [
      "223.5.5.5",
      "119.29.29.29"
    ],
    // 只用于解析机场节点域名，避免代理 DNS 依赖代理自身形成解析环路
    "proxy-server-nameserver": [
      "https://dns.alidns.com/dns-query",
      "https://doh.pub/dns-query"
    ],
    // DIRECT 出站使用国内 DNS
    "direct-nameserver": [
      "https://dns.alidns.com/dns-query",
      "https://doh.pub/dns-query"
    ],
    "direct-nameserver-follow-policy": false,
    // 默认上游使用代理节点组
    "nameserver": [
      "https://dns.google/dns-query#🚀 节点选择",
      "https://cloudflare-dns.com/dns-query#🚀 节点选择"
    ],
    "nameserver-policy": {
      "geosite:cn,private": [
        "https://dns.alidns.com/dns-query#DIRECT",
        "https://doh.pub/dns-query#DIRECT"
      ],
      "geosite:geolocation-!cn": [
        "https://dns.google/dns-query#🚀 节点选择",
        "https://cloudflare-dns.com/dns-query#🚀 节点选择"
      ]
    }
  };

  // ================================================================
  // 3. TUN 与嗅探配置
  // ================================================================
  config["tun"] = {
    "enable": true,
    // device / inet4-address 交由客户端管理
    "stack": "gvisor",
    "dns-hijack": ["any:53", "tcp://any:53"],
    "auto-route": true,
    "auto-detect-interface": true,
    "strict-route": false,
    "mtu": 1400,
    "disable-icmp-forwarding": true
  };

  config["sniffer"] = {
    "enable": true,
    "parse-pure-ip": false,
    "force-dns-mapping": true,
    "override-destination": true,
    "sniff": {
      "HTTP": { "ports": [80, "8080-8880"] },
      "TLS": { "ports": [443, 8443] },
      "QUIC": { "ports": [443, 8443] }
    },
    "skip-domain": [
      "+.push.apple.com",
      "+.mijia.cloud",
      "+.jd.com",
      "+.360buyimg.com",
      "+.jcloudcs.com",
      "+.douyin.com",
      "+.amemv.com",
      "+.qpic.cn",
      "+.weixin.qq.com",
      "+.wechat.com",
      "+.wx.qq.com",
      "+.qlogo.cn",
      "+.tenpay.com",
      "+.wechatpay.cn",
      "+.servicewechat.com",
      "+.market.xiaomi.com",
      "+.kspkg.com"
    ]
  };

  // ================================================================
  // 4. 节点过滤与地区分组
  // ================================================================
  const qureBase = "https://ghfast.top/https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/";
  const perfectIconBase = "https://ghfast.top/https://raw.githubusercontent.com/n0de-sudo/Perfect-Rules/main/Clash/icons/";

  const regionConfig = [
    {
      name: "🇭🇰 香港节点",
      regex: /香港|🇭🇰|\b(HK|HKG|Hong\s*Kong|HongKong)\b/i,
      icon: qureBase + "Hong_Kong.png"
    },
    {
      name: "🇹🇼 台湾节点",
      regex: /台湾|台灣|台北|🇹🇼|\b(TW|TWN|TPE|Taiwan|Taipei)\b/i,
      icon: qureBase + "Taiwan.png"
    },
    {
      name: "🇯🇵 日本节点",
      regex: /日本|东京|大阪|🇯🇵|\b(JP|JPN|NRT|HND|KIX|Japan|Tokyo|Osaka)\b/i,
      icon: qureBase + "Japan.png"
    },
    {
      name: "🇸🇬 新加坡节点",
      regex: /新加坡|狮城|🇸🇬|\b(SG|SGP|SIN|Singapore)\b/i,
      icon: qureBase + "Singapore.png"
    },
    {
      name: "🇰🇷 韩国节点",
      regex: /韩国|首尔|🇰🇷|\b(KR|KOR|Korea|Seoul)\b/i,
      icon: qureBase + "Korea.png"
    },
    {
      name: "🇺🇸 美国节点",
      regex: /美国|洛杉矶|圣何塞|西雅图|硅谷|🇺🇸|\b(US|USA|United\s*States|America|Los\s*Angeles|San\s*Jose|Seattle)\b/i,
      icon: qureBase + "United_States.png"
    },
    {
      name: "🇨🇦 加拿大节点",
      regex: /加拿大|多伦多|温哥华|蒙特利尔|🇨🇦|\b(CAN|Canada|Toronto|Vancouver|Montreal|YVR|YYZ)\b/i,
      icon: qureBase + "Canada.png"
    },
    {
      name: "🇬🇧 英国节点",
      regex: /英国|伦敦|🇬🇧|\b(UK|GB|GBR|United\s*Kingdom|Britain|London)\b/i,
      icon: qureBase + "United_Kingdom.png"
    }
  ];

  const matchedSet = new Set();
  const regionGroups = [];
  const availableRegionNames = [];

  // 常规地区：自动测速
  for (const reg of regionConfig) {
    const matched = allProxyNames.filter(name => reg.regex.test(name));

    if (matched.length > 0) {
      matched.forEach(n => matchedSet.add(n));
      availableRegionNames.push(reg.name);

      regionGroups.push({
        name: reg.name,
        type: "url-test",
        url: "https://www.gstatic.com/generate_204",
        interval: 600,
        tolerance: 80,
        timeout: 5000,
        "max-failed-times": 3,
        "expected-status": "204",
        lazy: true,
        proxies: matched,
        icon: reg.icon
      });
    }
  }

  // 其他地区：同样使用自动测速
  const otherProxies = allProxyNames.filter(name => !matchedSet.has(name));

  if (otherProxies.length > 0) {
    availableRegionNames.push("🌐 其他地区");

    regionGroups.push({
      name: "🌐 其他地区",
      type: "url-test",
      url: "https://www.gstatic.com/generate_204",
      interval: 600,
      tolerance: 80,
      timeout: 5000,
      "max-failed-times": 3,
      "expected-status": "204",
      lazy: true,
      proxies: otherProxies,
      icon: qureBase + "Global.png"
    });
  }

  // ================================================================
  // 5. 核心策略组
  // ================================================================

  // 主节点选择：包含所有地区组
  const mainSelectorOptions = [
    "♻️ 自动选择",
    "🎯 手动选择",
    ...availableRegionNames,
    "DIRECT"
  ];

  // 日常业务策略组
  const serviceSelectorOptions = [
    "🚀 节点选择",
    "🎯 手动选择",
    ...availableRegionNames,
    "♻️ 自动选择",
    "DIRECT"
  ];

  // AI / TikTok：
  // 仅展示常用非香港地区测速组 + 全量手动选择。
  // 不展示香港地区组、其他地区组和节点选择。
  // 如需特殊地区节点，可进入手动选择主动指定。
  const aiRegionNames = availableRegionNames.filter(
    name => !name.includes("香港") && name !== "🌐 其他地区"
  );

  const aiSelectorOptions = [
    ...aiRegionNames,
    "🎯 手动选择"
  ];

  const serviceGroups = [
    {
      name: "🚀 节点选择",
      type: "select",
      proxies: mainSelectorOptions,
      icon: qureBase + "Proxy.png"
    },
    {
      name: "♻️ 自动选择",
      type: "url-test",
      url: "https://www.gstatic.com/generate_204",
      interval: 600,
      tolerance: 80,
      timeout: 5000,
      "max-failed-times": 3,
      "expected-status": "204",
      lazy: true,
      proxies: allProxyNames,
      icon: qureBase + "Auto.png"
    },
    {
      name: "🎯 手动选择",
      type: "select",
      proxies: allProxyNames,
      icon: qureBase + "Direct.png"
    },
    {
      name: "🤖 AI 服务",
      type: "select",
      proxies: aiSelectorOptions,
      icon: qureBase + "ChatGPT.png"
    },
    {
      name: "🎵 TikTok",
      type: "select",
      proxies: aiSelectorOptions,
      icon: qureBase + "TikTok.png"
    },
    {
      name: "🎬 国外媒体",
      type: "select",
      proxies: serviceSelectorOptions,
      icon: perfectIconBase + "YouTube.png"
    },
    {
      name: "🔍 谷歌服务",
      type: "select",
      proxies: serviceSelectorOptions,
      icon: perfectIconBase + "Google.png"
    },
    {
      name: "🍎 苹果服务",
      type: "select",
      proxies: ["DIRECT", ...serviceSelectorOptions],
      icon: perfectIconBase + "Apple.png"
    },
    {
      name: "🪟 微软服务",
      type: "select",
      proxies: ["DIRECT", ...serviceSelectorOptions],
      icon: qureBase + "Microsoft.png"
    },
    {
      name: "🐟 漏网之鱼",
      type: "select",
      proxies: ["🚀 节点选择", "DIRECT"],
      icon: qureBase + "Final.png"
    }
  ];

  config["proxy-groups"] = [...serviceGroups, ...regionGroups];

  // ================================================================
  // 6. 规则集提供器
  // ================================================================
  config["rule-providers"] = {
    private: {
      type: "http",
      behavior: "domain",
      format: "text",
      url: "https://ghfast.top/https://raw.githubusercontent.com/Loyalsoldier/clash-rules/release/private.txt",
      path: "./ruleset/private.txt",
      interval: 86400
    },
    direct: {
      type: "http",
      behavior: "domain",
      format: "text",
      url: "https://ghfast.top/https://raw.githubusercontent.com/Loyalsoldier/clash-rules/release/direct.txt",
      path: "./ruleset/direct.txt",
      interval: 86400
    },
    proxy: {
      type: "http",
      behavior: "domain",
      format: "text",
      url: "https://ghfast.top/https://raw.githubusercontent.com/Loyalsoldier/clash-rules/release/proxy.txt",
      path: "./ruleset/proxy.txt",
      interval: 86400
    },
    telegramcidr: {
      type: "http",
      behavior: "ipcidr",
      format: "text",
      url: "https://ghfast.top/https://raw.githubusercontent.com/Loyalsoldier/clash-rules/release/telegramcidr.txt",
      path: "./ruleset/telegramcidr.txt",
      interval: 86400
    }
  };

  // ================================================================
  // 7. 路由分流规则
  // ================================================================
  config["rules"] = [
    // 1. 本地局域网与私有地址
    "RULE-SET,private,DIRECT",
    "GEOIP,PRIVATE,DIRECT,no-resolve",

    // 2. 小米系统与应用商店
    "DOMAIN-SUFFIX,market.xiaomi.com,DIRECT",
    "DOMAIN-SUFFIX,market.intl.xiaomi.com,DIRECT",
    "DOMAIN-SUFFIX,xiaomi.com,DIRECT",
    "DOMAIN-SUFFIX,xiaomi.net,DIRECT",
    "DOMAIN-SUFFIX,mi-img.com,DIRECT",
    "DOMAIN-SUFFIX,mi.com,DIRECT",
    "DOMAIN-SUFFIX,kspkg.com,DIRECT",
    "DOMAIN-SUFFIX,ksyun.com,DIRECT",
    "DOMAIN-SUFFIX,mijia.cloud,DIRECT",
    "DOMAIN-SUFFIX,miio.com,DIRECT",
    "DOMAIN-SUFFIX,miot-spec.org,DIRECT",
    "DOMAIN-KEYWORD,appmifile,DIRECT",
    "DOMAIN-KEYWORD,market-app,DIRECT",

    // 微信通信、支付与朋友圈长连接
    "DOMAIN-SUFFIX,weixin.qq.com,DIRECT",
    "DOMAIN-SUFFIX,wechat.com,DIRECT",
    "DOMAIN-SUFFIX,qpic.cn,DIRECT",
    "DOMAIN-SUFFIX,weixin.com,DIRECT",
    "DOMAIN-SUFFIX,wx.qq.com,DIRECT",
    "DOMAIN-SUFFIX,qlogo.cn,DIRECT",
    "DOMAIN-SUFFIX,tenpay.com,DIRECT",
    "DOMAIN-SUFFIX,wechatpay.cn,DIRECT",
    "DOMAIN-SUFFIX,servicewechat.com,DIRECT",
    "DOMAIN-KEYWORD,weixin,DIRECT",
    "IP-CIDR,101.32.0.0/16,DIRECT,no-resolve",
    "IP-CIDR,109.244.0.0/16,DIRECT,no-resolve",
    "IP-CIDR,129.226.0.0/16,DIRECT,no-resolve",
    "IP-CIDR,183.3.224.0/19,DIRECT,no-resolve",

    // 字节 / 懂车帝 / 抖音
    "DOMAIN-SUFFIX,byteimg.com,DIRECT",
    "DOMAIN-SUFFIX,bytecdn.cn,DIRECT",
    "DOMAIN-SUFFIX,snssdk.com,DIRECT",
    "DOMAIN-SUFFIX,toutiao.com,DIRECT",
    "DOMAIN-SUFFIX,toutiaoimg.com,DIRECT",
    "DOMAIN-SUFFIX,toutiaocdn.com,DIRECT",
    "DOMAIN-SUFFIX,dcdapp.com,DIRECT",
    "DOMAIN-SUFFIX,dongchedi.com,DIRECT",
    "DOMAIN-KEYWORD,douyinvod,DIRECT",
    "DOMAIN-SUFFIX,amemv.com,DIRECT",
    "DOMAIN-SUFFIX,pstatp.com,DIRECT",
    "DOMAIN-SUFFIX,douyin.com,DIRECT",

    // 京东全量业务
    "DOMAIN-SUFFIX,jd.com,DIRECT",
    "DOMAIN-SUFFIX,360buy.com,DIRECT",
    "DOMAIN-SUFFIX,360buyimg.com,DIRECT",
    "DOMAIN-SUFFIX,jcloudcs.com,DIRECT",
    "DOMAIN-SUFFIX,jdpay.com,DIRECT",
    "DOMAIN-SUFFIX,3.cn,DIRECT",

    // IT之家等其他日常 App
    "DOMAIN-SUFFIX,ithome.com,DIRECT",
    "DOMAIN-SUFFIX,ruanmei.com,DIRECT",

    // 3. YouTube 广告与打点域名拦截
    // 不封锁 UDP/443，保留 QUIC 播放能力
    "DOMAIN,s.youtube.com,REJECT",
    "DOMAIN,video-stats.l.google.com,REJECT",
    "DOMAIN-SUFFIX,doubleclick.net,REJECT",
    "DOMAIN-SUFFIX,googlesyndication.com,REJECT",
    "DOMAIN-SUFFIX,googleadservices.com,REJECT",
    "DOMAIN,youtubei.googleapis.com,🎬 国外媒体",

    // 4. Gemini 专属规则，优先于 Google 通用规则
    "DOMAIN-SUFFIX,generativelanguage.googleapis.com,🤖 AI 服务",
    "DOMAIN-SUFFIX,aistudio.google.com,🤖 AI 服务",
    "DOMAIN-SUFFIX,makersuite.google.com,🤖 AI 服务",
    "DOMAIN-SUFFIX,ai.google.dev,🤖 AI 服务",
    "DOMAIN-SUFFIX,gemini.google.com,🤖 AI 服务",
    "DOMAIN-SUFFIX,googlevideo.com,🎬 国外媒体",

    // 5. AI 服务
    "GEOSITE,openai,🤖 AI 服务",
    "GEOSITE,anthropic,🤖 AI 服务",
    "DOMAIN-SUFFIX,claude.ai,🤖 AI 服务",
    "DOMAIN-SUFFIX,perplexity.ai,🤖 AI 服务",

    // TikTok 与国外媒体
    "GEOSITE,tiktok,🎵 TikTok",
    "GEOSITE,youtube,🎬 国外媒体",
    "GEOSITE,netflix,🎬 国外媒体",
    "GEOSITE,spotify,🎬 国外媒体",

    // Google / GitHub / Telegram
    "GEOSITE,google,🔍 谷歌服务",
    "GEOSITE,github,🚀 节点选择",
    "GEOSITE,telegram,🚀 节点选择",
    "RULE-SET,telegramcidr,🚀 节点选择,no-resolve",

    // Apple / Microsoft / Steam
    "GEOSITE,apple,🍎 苹果服务",
    "GEOSITE,microsoft,🪟 微软服务",
    "GEOSITE,steam,DIRECT",

    // 6. 国内直连与海外代理兜底
    "RULE-SET,direct,DIRECT",
    "GEOSITE,cn,DIRECT",
    "GEOIP,CN,DIRECT,no-resolve",
    "RULE-SET,proxy,🚀 节点选择",
    "MATCH,🐟 漏网之鱼"
  ];

  return config;
};
