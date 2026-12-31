// node tools/fonts.mjs [--check]。原檔與獨立 Python 環境的準備方式見 ASSETS.md。
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { parseAst } from 'vite';

const check = process.argv[2] === '--check' || process.argv[2] === 'check';
if (!check && process.argv.length > 2) throw Error('用法：node tools/fonts.mjs [--check]');
const read = path => readFileSync(path, 'utf8');
const html = read('index.html').replace(/<!--[^]*?-->/g, '').replace(/&#(x[\da-f]+|\d+);/gi,
  (_, n) => String.fromCodePoint(parseInt(n.replace(/^x/i, '0x'))));
const ascii = Array.from({length: 95}, (_, i) => String.fromCharCode(32 + i)).join('');
const sets = {
  UI: new Set(ascii),
  Paper: new Set(' 0123456789.'), // 清單序號與動態時間
  Title: new Set()
};
function add(role, value) {
  for (const c of value) if (!/[\p{Cc}\p{Cf}]/u.test(c)) sets[role].add(c);
}
add('UI', html);
for (const m of html.matchAll(/<h1\b[^>]*>([^<]*)<\/h1>/gi)) add('Title', m[1]);

// 讀取字串與範本的實值，忽略 JS 註解。其餘介面採聯集，含地名、碰撞原因和插值用的詞。
function collect(node, role) {
  if (!node || typeof node !== 'object') return;
  if (node.type === 'MethodDefinition' && ['slip', 'receipt'].includes(node.key.name)
      || node.type === 'VariableDeclarator' && ['duration','receiptStamp'].includes(node.id.name)) role = 'Paper';
  if (node.type === 'CallExpression') {
    const fn = node.callee.property?.name, args = node.arguments;
    if (fn === 'slip' || fn === 'receipt') role = 'Paper';
    if (fn === 'line' && args[2]?.value === true || node.callee.name === 'h' &&
        (args[0]?.value === 'h1' || args[2]?.property?.name === 'where')) role = 'Title';
  }
  if (node.type === 'Literal' && typeof node.value === 'string') add(role, node.value);
  if (node.type === 'TemplateElement') {
    // GLSL 也放在範本裡，別把著色器的註解打進字型。
    const s = node.value.cooked ?? node.value.raw;
    add(role, /\b(?:vec[234]|uniform|gl_Position|gl_FragColor)\b/.test(s)
      ? s.replace(/\/\/[^\n]*|\/\*[^]*?\*\//g, '') : s);
  }
  for (const child of Object.values(node)) collect(child, role);
}
for (const file of readdirSync('src', {recursive: true})) {
  if (/\.m?js$/.test(file)) collect(parseAst(read('src/' + file)), file.replaceAll('\\','/') === 'game/delivery.js' ? 'Paper' : 'UI');
  if (file.endsWith('.css')) for (const m of read('src/' + file).matchAll(/content:\s*(['"])(.*?)\1/g)) add('UI', m[2]);
}
// 碰撞訊息等也可能使用貨物名稱。
add('UI', sets.Paper);
const chars = Object.fromEntries(Object.entries(sets).map(([k,v]) => [k, [...v].sort().join('')]));
const python = process.env.RIDE_FONT_PYTHON || 'out/font/venv/bin/python';
if (!existsSync(python)) throw Error('請先依 ASSETS.md 建立 out/font/venv');
const result = spawnSync(python, ['-I', '-c', String.raw`
import sys, json, io
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.transformPen import TransformPen

chars, check = json.loads(sys.argv[1])
dest = Path('public/fonts')
files = {}
def build(src, role, family, text):
    font = TTFont(src/'font.ttf', recalcTimestamp=False)
    opts = subset.Options()
    opts.hinting = False
    opts.drop_tables += ["vhea", "vmtx", "BASE"]
    opts.layout_features = ['kern','tnum','ccmp']
    opts.name_IDs = [0,1,2,3,4,5,6,8,9,13,14]
    sub = subset.Subsetter(options=opts)
    arrows = {'◂':'◀','▸':'▶'} if role == 'UI' else {}
    sub.populate(text=text + ''.join(arrows.values()))
    sub.subset(font)
    if role == 'Title':
        instantiateVariableFont(font, {'wght':400}, inplace=True, static=True)
    # 相片模式的 U+25C2、U+25B8，從同款的大三角縮製，保留遊戲原字碼。
    for small, large in arrows.items():
        cmap = font.getBestCmap()
        if ord(small) in cmap: continue
        name = 'uni%04X' % ord(small)
        pen = TTGlyphPen(None)
        font['glyf'][cmap[ord(large)]].draw(TransformPen(pen,(.62,0,0,.62,190,145)),font['glyf'])
        glyph = pen.glyph()
        glyph.recalcBounds(font['glyf'])
        font['glyf'][name] = glyph
        font['hmtx'][name] = (1000, glyph.xMin)
        for table in font['cmap'].tables:
            if table.isUnicode(): table.cmap[ord(small)] = name
    # 捨棄各語系舊的識別名稱，保留作者、版權、版本及授權。
    names = font['name']
    ps = family.replace(' ', '')
    ids = {1:family, 2:'Regular', 3:ps+'-Subset', 4:family, 6:ps, 16:family, 17:'Regular', 25:ps}
    names.names = [n for n in names.names if n.nameID not in ids]
    for k,v in ids.items(): names.setName(v,k,3,1,1033)
    font.flavor = 'woff2'
    out = io.BytesIO()
    font.save(out)
    return out.getvalue()

for role,source in [('UI','notosanstc'),('Paper','iansui'),('Title','notoseriftc')]:
    src = Path('out/font/src')/source
    path = dest/('ride-'+role.lower()+'.woff2')
    license = dest/('OFL-'+source+'.txt')
    family = 'Ride '+role
    data = path.read_bytes() if check else build(src,role,family,chars[role])
    files[path] = data
    files[license] = license.read_bytes() if check else (src/'OFL.txt').read_bytes()
    f = TTFont(io.BytesIO(data))
    cmap = f.getBestCmap()
    missing = [c for c in chars[role] if cmap.get(ord(c),'.notdef') == '.notdef']
    if missing:
        sys.exit(f'{path} 缺字：'+ ' '.join(f'{c} (U+{ord(c):04X})' for c in missing))
    if f['name'].getDebugName(1) != family: sys.exit(f'{path} 內部名稱不符')
    if role != 'Title' and len({f['hmtx'][cmap[ord(c)]][0] for c in '0123456789'}) != 1:
        sys.exit(f'{path} 數字不等寬')
    print(f'{path}　{len(chars[role])} 字　{len(data):,} bytes')
size = sum(map(len, files.values())) + sum(p.stat().st_size for p in dest.glob('*.woff2') if p not in files)
print(f'含授權共 {size:,} bytes')
if size > 600000: sys.exit('超過 600 KB')
if not check:
    dest.mkdir(parents=True, exist_ok=True)
    for path,data in files.items(): path.write_bytes(data)
`, JSON.stringify([chars, check])], {stdio: "inherit"});
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
