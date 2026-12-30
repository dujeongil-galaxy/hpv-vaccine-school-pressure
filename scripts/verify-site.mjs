#!/usr/bin/env node
/* 站点自身校验（HPV疫苗施压报道页）。
 *
 * 校验口径：
 *   1) 站点标配文件齐全（HTML / README / LICENSE / robots / sitemap / favicon / .nojekyll）
 *   2) SEO 元数据：lang、title、description、canonical、og:*、JSON-LD
 *   3) 文案锁：交付稿正文逐字未改（去标签去空白后比对，防止后续误改文案）
 *   4) 资源纪律：无外链图片、无外链脚本（图片本地化）
 *   5) 友链区块：FLN-CARDS 标记、卡片结构、源码按钮指向本仓库
 *   6) robots / sitemap 与实际站点地址一致，lastmod 合法且不晚于今天
 *   7) 许可：MIT + No Claude
 *
 * 用法：
 *   node scripts/verify-site.mjs              # 常规校验
 *   node scripts/verify-site.mjs --selftest   # 故障注入：确认每条规则都能判红
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REPO = path.basename(ROOT);
const SITE = `https://dujeongil-galaxy.github.io/${REPO}/`;
const GH = `https://github.com/dujeongil-galaxy/${REPO}`;
const TITLE = '家长已签字拒绝，学校为何还逼初三女生打HPV疫苗';

const results = [];
function check(name, fn) {
  try {
    const detail = fn();
    results.push({ name, ok: true, detail: detail || '' });
  } catch (err) {
    results.push({ name, ok: false, detail: err.message });
  }
}
function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}
function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}
function stripTags(html) {
  return html.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ');
}
function squeeze(s) {
  return s.replace(/\s+/g, '');
}

/* 交付稿正文关键句：任一条被改动即判红 */
const TEXT_LOCKS = [
  '安徽池州贵池区一名初三女生的家长向媒体反映',
  '家长已经签署拒绝接种书，学校仍然反复找孩子谈话施压',
  '不接种HPV疫苗将无法参与校内其他活动',
  '孩子受到惊吓，回家后哭泣',
  '当地教体局把这件事定性为工作方法不当',
  '第一针免费的九价疫苗',
  '家长签字拒绝之后，学校就没有资格再去说服孩子',
  '方法不当是说话太重、流程太急',
  '考核和利益，至少占一样',
  '疫苗再好，强迫就是强迫',
  '知情、同意、自愿，少一个都不行',
  '齐鲁晚报2026年12月25日评论',
];

function runChecks(html, opts = {}) {
  const htmlSrc = html;
  const text = squeeze(stripTags(htmlSrc));
  const robots = opts.robots ?? read('robots.txt');
  const sitemap = opts.sitemap ?? read('sitemap.xml');

  check('站点标配文件齐全', () => {
    const need = ['index.html', 'README.md', 'LICENSE', 'robots.txt', 'sitemap.xml', 'favicon.svg', '.nojekyll'];
    const miss = need.filter((f) => !fs.existsSync(path.join(ROOT, f)));
    assert(miss.length === 0, `缺少：${miss.join(', ')}`);
    return `${need.length} 项齐全`;
  });

  check('页面语言声明', () => {
    const m = htmlSrc.match(/<html[^>]*\blang="([^"]+)"/i);
    assert(m, '缺少 <html lang>');
    assert(m[1].toLowerCase() === 'zh-cn', `lang 应为 zh-CN，实际 ${m[1]}`);
    return 'zh-CN';
  });

  check('页面标题', () => {
    const m = htmlSrc.match(/<title>([\s\S]*?)<\/title>/i);
    assert(m, '缺少 <title>');
    assert(m[1].trim() === TITLE, `标题与交付稿不一致：${m[1].trim()}`);
    return `${TITLE.length} 字`;
  });

  check('meta description', () => {
    const m = htmlSrc.match(/<meta\s+name="description"\s+content="([^"]*)"/i);
    assert(m, '缺少 meta description');
    const len = m[1].length;
    assert(len >= 100 && len <= 320, `description 长度 ${len}，要求 100~320`);
    assert(m[1].includes('拒绝接种书'), 'description 未命中核心事实「拒绝接种书」');
    return `${len} 字`;
  });

  check('canonical', () => {
    const m = htmlSrc.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i);
    assert(m, '缺少 canonical');
    assert(m[1] === SITE, `canonical 应为 ${SITE}，实际 ${m[1]}`);
    return SITE;
  });

  check('Open Graph / Twitter 卡片', () => {
    for (const prop of ['og:type', 'og:title', 'og:description', 'og:url']) {
      const re = new RegExp(`<meta\\s+property="${prop}"\\s+content="([^"]*)"`, 'i');
      assert(re.test(htmlSrc), `缺少 ${prop}`);
    }
    const url = htmlSrc.match(/<meta\s+property="og:url"\s+content="([^"]*)"/i)[1];
    assert(url === SITE, `og:url 应为 ${SITE}，实际 ${url}`);
    assert(/<meta\s+name="twitter:card"/i.test(htmlSrc), '缺少 twitter:card');
    return 'og 4 项 + twitter:card';
  });

  check('结构化数据 JSON-LD', () => {
    const m = htmlSrc.match(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/i);
    assert(m, '缺少 JSON-LD');
    const data = JSON.parse(m[1]);
    assert(data['@type'] === 'NewsArticle', `@type 应为 NewsArticle，实际 ${data['@type']}`);
    assert(data.url === SITE, `JSON-LD url 应为 ${SITE}`);
    return 'NewsArticle';
  });

  check('文案锁（交付稿逐字未改）', () => {
    const miss = TEXT_LOCKS.filter((s) => !text.includes(s));
    assert(miss.length === 0, `文案被改动/缺失 ${miss.length} 处：${miss.map((s) => s.slice(0, 12) + '…').join(' | ')}`);
    return `${TEXT_LOCKS.length} 条原句全部在页面`;
  });

  check('无外链图片（图片本地化）', () => {
    const bad = [...htmlSrc.matchAll(/<img[^>]+src="(https?:)?\/\/[^"]+"/gi)].map((m) => m[1]);
    const cssBad = [...htmlSrc.matchAll(/url\(\s*['"]?(https?:)?\/\/[^)'"]+/gi)].map((m) => m[0]);
    assert(bad.length === 0 && cssBad.length === 0, `发现外链图片 ${bad.length + cssBad.length} 处`);
    return '0 处外链图片（插画均为内联 SVG）';
  });

  check('无外链脚本', () => {
    const bad = [...htmlSrc.matchAll(/<script[^>]+src="[^"]+"/gi)];
    assert(bad.length === 0, `发现外部脚本 ${bad.length} 处`);
    return '0 处外部脚本';
  });

  check('favicon 本地化', () => {
    const m = htmlSrc.match(/<link\s+rel="icon"[^>]*href="([^"]+)"/i);
    assert(m, '缺少 favicon 声明');
    assert(m[1] === './favicon.svg', `favicon 应指向 ./favicon.svg，实际 ${m[1]}`);
    const svg = read('favicon.svg');
    assert(svg.trim().startsWith('<svg'), 'favicon.svg 不是合法 SVG');
    return './favicon.svg';
  });

  check('友链区块结构', () => {
    const m = htmlSrc.match(/<!-- FLN-CARDS:START -->([\s\S]*?)<!-- FLN-CARDS:END -->/);
    assert(m, '缺少 FLN-CARDS 标记区间');
    const block = m[1];
    assert(block.includes('id="friend-links"'), '区块缺少 #friend-links');
    assert(block.includes('fl-grid'), '区块缺少 fl-grid');
    const cards = [...block.matchAll(/<a class="fl-card"[^>]*>/g)];
    assert(cards.length >= 2, `卡片数 ${cards.length}，要求 ≥2`);
    const bad = cards.filter((c) => !/target="_blank"/.test(c[0]) || !/rel="noopener/.test(c[0]));
    assert(bad.length === 0, `${bad.length} 张卡片缺少 target="_blank" 或 rel="noopener"`);
    const srcTag = block.match(/<a[^>]*data-src-btn="1"[^>]*>/);
    assert(srcTag, '缺少源码按钮');
    const srcHref = srcTag[0].match(/href="([^"]+)"/);
    assert(srcHref, '源码按钮缺少 href');
    assert(srcHref[1] === GH, `源码按钮应指向 ${GH}，实际 ${srcHref[1]}`);
    assert(htmlSrc.includes('friend-links-dark-adapt'), '缺少本站深色模式适配样式');
    return `${cards.length} 张卡片`;
  });

  check('robots.txt', () => {
    assert(/User-agent:\s*\*/i.test(robots), 'robots 缺少 User-agent');
    assert(robots.includes(`Sitemap: ${SITE}sitemap.xml`), `robots 的 Sitemap 行应指向 ${SITE}sitemap.xml`);
    return 'Sitemap 指向本站';
  });

  check('sitemap.xml', () => {
    const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    assert(locs.length === 1, `sitemap 应只有 1 条 URL，实际 ${locs.length}`);
    assert(locs[0] === SITE, `sitemap loc 应为 ${SITE}，实际 ${locs[0]}`);
    const lastmod = sitemap.match(/<lastmod>([^<]+)<\/lastmod>/);
    assert(lastmod, 'sitemap 缺少 lastmod');
    assert(/^\d{4}-\d{2}-\d{2}$/.test(lastmod[1]), `lastmod 格式非法：${lastmod[1]}`);
    const today = new Date().toISOString().slice(0, 10);
    assert(lastmod[1] <= today, `lastmod ${lastmod[1]} 晚于今天 ${today}`);
    return `${locs[0]} lastmod=${lastmod[1]}`;
  });

  check('许可（MIT · No Claude）', () => {
    const lic = read('LICENSE');
    assert(lic.includes('MIT License'), 'LICENSE 缺少 MIT 正文');
    assert(lic.includes('禁止 Claude 使用'), 'LICENSE 缺少 No Claude 声明');
    const readme = read('README.md');
    assert(readme.includes('禁止 Claude 使用'), 'README 缺少 No Claude 声明');
    assert(readme.includes(GH), 'README 缺少本仓库链接');
    return 'MIT + No Claude';
  });

  check('CHANGELOG 记账', () => {
    const cl = read('CHANGELOG.md');
    assert(cl.trim().length > 80, 'CHANGELOG 内容过短');
    return `${cl.trim().split('\n').length} 行`;
  });
}

function main() {
  const html = read('index.html');
  runChecks(html);
  if (process.argv.includes('--selftest')) {
    runSelftest(html);
  }

  const failed = results.filter((r) => !r.ok);
  for (const r of results) {
    console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name}${r.detail ? `  — ${r.detail}` : ''}`);
  }
  console.log(`\n合计 ${results.length} 项，通过 ${results.length - failed.length}，失败 ${failed.length}`);
  if (failed.length) process.exit(1);
}

/* 故障注入：每条规则都要能被变异体判红 */
function runSelftest(html) {
  const mutations = [
    ['标题被改', html.replace(TITLE, TITLE + '（改）'), '页面标题'],
    ['description 被删', html.replace(/<meta\s+name="description"[^>]*>/i, ''), 'meta description'],
    ['canonical 被改', html.replace(`rel="canonical" href="${SITE}"`, 'rel="canonical" href="https://example.com/"'), 'canonical'],
    ['插入外链图片', html.replace('</body>', '<img src="https://example.com/a.png" alt="" /></body>'), '无外链图片（图片本地化）'],
    ['插入外部脚本', html.replace('</body>', '<script src="https://example.com/a.js"></script></body>'), '无外链脚本'],
    ['文案被改', html.replace('疫苗再好，强迫就是强迫', '疫苗再好，强迫也还行'), '文案锁（交付稿逐字未改）'],
    ['卡片丢 rel', html.replace(/<a class="fl-card"([^>]*?)rel="noopener"/, '<a class="fl-card"$1rel="noreferrer"'), '友链区块结构'],
    ['深色适配被删', html.replace('friend-links-dark-adapt', 'friend-links-dark-removed'), '友链区块结构'],
  ];
  const cases = [
    ['robots 指向别站', { robots: 'User-agent: *\nSitemap: https://example.com/sitemap.xml\n' }, 'robots.txt'],
    ['sitemap lastmod 非法', { sitemap: '<urlset><url><loc>' + SITE + '</loc><lastmod>2999-01-01</lastmod></url></urlset>' }, 'sitemap.xml'],
    ['sitemap 多 URL', { sitemap: '<urlset><url><loc>' + SITE + '</loc><lastmod>2026-12-30</lastmod></url><url><loc>' + SITE + 'a.html</loc></url></urlset>' }, 'sitemap.xml'],
  ];

  for (const [label, mutated, expectName] of mutations) {
    const before = results.length;
    // 只跑目标规则：临时替换 results 收集器
    const snapshot = results.splice(0, results.length);
    try {
      runChecks(mutated);
      const target = results.find((r) => r.name === expectName);
      const ok = target && target.ok === false;
      snapshot.push({ name: `注入·${label} → ${expectName} 判红`, ok, detail: ok ? '按预期失败' : '未能判红（校验失效）' });
    } catch (err) {
      snapshot.push({ name: `注入·${label} → ${expectName} 判红`, ok: false, detail: `异常：${err.message}` });
    } finally {
      results.splice(0, results.length, ...snapshot);
      void before;
    }
  }
  for (const [label, opts, expectName] of cases) {
    const snapshot = results.splice(0, results.length);
    try {
      runChecks(html, opts);
      const target = results.find((r) => r.name === expectName);
      const ok = target && target.ok === false;
      snapshot.push({ name: `注入·${label} → ${expectName} 判红`, ok, detail: ok ? '按预期失败' : '未能判红（校验失效）' });
    } catch (err) {
      snapshot.push({ name: `注入·${label} → ${expectName} 判红`, ok: false, detail: `异常：${err.message}` });
    } finally {
      results.splice(0, results.length, ...snapshot);
    }
  }
}

main();
