import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const shared = read('./global-feedback-v63.js');
const app = read('./app.js');
const student = read('./student-workspace-v59.js');
const auth = read('./auth-gateway-v59.js');
const publicHome = read('./public-home-v60.js');
const daily = read('./daily-challenge-v51.11.js');
const channel = read('./channel-prompt.js');
const css = read('./brand-and-feedback-v62.css');
const premiumCss = read('./premium-interface.css');
const examCss = read('./exam-workspace-v51.css');
const dailyPremiumCss = read('./daily-premium-v51.12.css');
const portalCss = read('./portal-v52.css');
const academyCss = read('./academy-refinement-v66.css');
const html = read('./index.html');
const pkg = JSON.parse(read('./package.json'));

assert.match(shared, /var emojiByName=\{/);
assert.match(shared, /var legacySymbols=\{/);
assert.match(shared, /class="gb62-emoji-icon"/);
assert.match(shared, /className='gb63-emoji-prefix'/);
assert.match(shared, /font-size:/);
assert.doesNotMatch(shared, /return '<svg class="gb62-svg-icon"/, 'The shared icon helper must not emit monochrome SVG icons.');
assert.doesNotMatch(shared, /var iconPaths=\{/, 'The previous SVG icon path map must be removed.');
assert.match(shared, /window\.gb62Icon=icon/);
assert.match(shared, /MutationObserver/, 'Dynamically rendered portal icons must also be normalized.');
for (const emoji of ['🏠','📊','🌍','🎓','👥','📣','📋','📚','📖','✍️','✨','🏆','🧠','⚙️','🧩','✅','🔍','🔔','🛡️','📅','🧮','❓','➕','🗑️','⚠️','🔗','⭐','🤖','🎯','👑','💳','🔒','💎','🖥️','📜','📥','🔄','⏳','📄','🎥','💡']) {
  assert.ok(shared.includes(emoji), 'Missing native emoji mapping: '+emoji);
}
assert.match(app, /window\.gb62Icon\?window\.gb62Icon\(icon,18\)/, 'Administrator navigation must use the shared emoji renderer.');
assert.match(student, /window\.gb62Icon\?window\.gb62Icon\(item\[1\],16\)/, 'Student navigation must use the shared emoji renderer.');
assert.match(student, /course\.icon_emoji\|\|'📘'/, 'Student Academy subjects must retain administrator-selected emoji.');
assert.match(auth, /<span>📋<\/span>/, 'Student account shortcuts must use real emoji.');
assert.match(auth, /<span>🏠<\/span>/, 'Academy shortcut must use a real emoji.');
assert.match(publicHome, /window\.gb62Icon\?window\.gb62Icon\('graduation'/, 'Public home icons must use the shared emoji renderer.');
assert.match(css, /Apple Color Emoji/);
assert.match(css, /font-variant-emoji:emoji/);
assert.ok(premiumCss.includes('content:"✨"'));
assert.doesNotMatch(examCss, /⬇️|⬆️/u, 'Assessment passage controls must not use arrow emoji.');
assert.ok(dailyPremiumCss.includes('content:"✨"'));
assert.ok(portalCss.includes("content:'✅'"));
assert.match(html, /global-feedback-v63\.js\?v=65\.9\.10/);
assert.match(html, /auth-gateway-v59\.js\?v=65\.9\.5/);
assert.match(html, /brand-and-feedback-v62\.css\?v=65\.8\.10/);
assert.ok(html.includes('app.js?v=65.9.10'));
assert.ok(html.includes('student-workspace-v59.js?v=65.9.10'));
assert.ok(html.includes('public-home-v60.js?v=65.9.10'));
assert.ok(html.includes('daily-challenge-v51.11.js?v=65.9.2'));
assert.ok(html.includes('channel-prompt.js?v=65.8.11'));
assert.ok(html.includes('premium-interface.css?v=65.8.11'));
assert.ok(html.includes('exam-workspace-v51.css?v=65.9.2'));
assert.ok(html.includes('academy-refinement-v66.css?v=65.9.2'));
assert.ok(html.includes('daily-premium-v51.12.css?v=65.8.11'));
assert.ok(html.includes('portal-v52.css?v=65.9.6'));
assert.equal(pkg.version, '65.9.10');
const arrowEmojiPattern = /[←↑→↓↔↕↖↗↘↙↩↪↫↬↭↮↯↰↱↲↳↴↵↶↷↸↹↺↻↼↽↾↿⇀⇁⇂⇃⇄⇅⇆⇇⇈⇉⇊⇋⇌⇍⇎⇏⇐⇑⇒⇓⇔⇕⇖⇗⇘⇙⇚⇛⇜⇝⇞⇟⇠⇡⇢⇣⇤⇥⇦⇧⇨⇩⇪⇫⇬⇭⇮⇯⇰⇱⇲⇳⇴⇵⇶⇷⇸⇹⇺⇻⇼⇽⇾⇿➔➜➝➞➟➠➡➢➣➤➥➦➧➨➩➪➫➬➭➮➯➱➲➳➴➵➶➷➸➹➺➻➼➽➾⟵⟶⟷⟸⟹⟺⤀⤁⤂⤃⤄⤅⤆⤇⤈⤉⤊⤋⤌⤍⤎⤏⤐⤑⤒⤓⤔⤕⤖⤗⤘⤙⤚⤛⤜⤝⤞⤟⤠⤡⤢⤣⤤⤥⤦⤧⤨⤩⤪⤫⤬⤭⤮⤯⤰⤱⤲⤳⬅⬆⬇⬈⬉⬊⬋⬌⬍⬎⬏⬐⬑⭅⭆⭇⭈⭉⭊⭋⭌⭍⭎⭏⭢⭠⭡⭣⭤⭥⭦⭧⭨⭩⭪⭫⭬⭭⭮⭯⭰⭱⭲⭳⯅⯆⯇⯈]/u;
for (const [label, source] of [['admin app',app],['student workspace',student],['student auth',auth],['public home',publicHome],['Daily Challenge',daily],['channel prompt',channel],['assessment styles',examCss],['Academy styles',academyCss]]) {
  assert.doesNotMatch(source.replace(/[←↑→↓]/gu,''), arrowEmojiPattern, label+' must not contain legacy arrow emoji decorations.');
  assert.ok(!source.includes('➡️')&&!source.includes('⬅️')&&!source.includes('⬆️')&&!source.includes('⬇️'), label+' must use plain Unicode arrows rather than coloured arrow emoji.');
}
assert.ok(publicHome.includes('class="gb60-entry-arrow" aria-hidden="true">→</b>'),
  'Homepage portal cards must retain a plain Unicode arrow.');
assert.match(shared, /\['➤','↩','→','←','↗','›','↦','↲'\]\.indexOf\(key\)>=0/,
  'The shared icon normaliser must strip legacy arrow glyphs instead of converting them to emoji.');
assert.match(shared, /first\.nodeValue=leading\+trimmed\.slice\(glyph\.length\)/,
  'Arrow glyph prefixes must be removed from existing rendered text.');

const stripEmojiVariation = (source) => {
  const variation = String.fromCharCode(0xFE0F);
  const pattern = new RegExp('['+String.fromCharCode(0x2000)+'-'+String.fromCharCode(0x27FF)+']'+variation,'gu');
  return source.replace(pattern,'');
};
// × is used by calculator/close controls and ▶️ is the assessment play action; arrow emoji are removed from the UI.
for (const [label, source] of [['admin app',app],['student workspace',student],['student auth',auth],['public home',publicHome],['Daily Challenge',daily],['channel prompt',channel]]) {
  assert.doesNotMatch(stripEmojiVariation(source), /[▦▤▧⊞◷⌂◎✦✧▥▣◫♙◇▨★☆✎✗↧↻⧉↩↦↲›ⓘ＋○◉]/u,
    label+' must not contain legacy monochrome icon glyphs.');
}
assert.ok(daily.includes('✨ THEORY QUESTION') || daily.includes('✨ ${esc(q.subject'), 'Daily Challenge decorative symbols must be native emoji.');
assert.ok(channel.includes('>❌</button>') && channel.includes('✨'), 'Channel prompt close and brand marks must use native emoji.');
assert.ok(app.includes('window.gb62Icon?window.gb62Icon(icon,18)'), 'The administrator menu must use the shared emoji renderer.');
assert.ok(student.includes("esc(course.icon_emoji||'📘')"), 'Administrator-selected Academy subject emoji must be preserved.');

console.log('PASS: global administrator, student, Academy and public-portal icons use native platform emoji.');
