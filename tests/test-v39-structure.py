"""Regression for V3.9 navigation/asset-only change. Use: python3 tests/test-v39-structure.py"""
from pathlib import Path
import json,re,sys,hashlib
from bs4 import BeautifulSoup
from PIL import Image
root=Path(__file__).resolve().parents[1]
pub=root/'public';s=BeautifulSoup((pub/'index.html').read_text(),'html.parser')
original=json.loads((root/'docs/sidebar-legacy-actions-v3-8.json').read_text())
nav=s.select_one('#sidebar-nav')
assert nav is not None
parents=nav.select('button.nav-parent')
assert len(parents)==len(original)==7,(len(parents),len(original))
actual={p.get('data-space'):[b.get('onclick') for b in p.find_next('div',class_='submenu-panel').select('button.nav-entry')] for p in parents}
assert sum(map(len,actual.values()))==36
for item in original:
  k=item['key']; want=[x['onclick'] for x in item['actions']]
  assert actual[k]==want,(k,actual[k],want)
assert (pub/'css/improvements-v3-9.css').exists()
assert (pub/'js/portal-branding-v3-9.js').exists()
assert s.select_one('#nav-filter')
assets=list((pub/'assets/products').glob('*.webp'))+list((pub/'assets/banners').glob('*.webp'))
assert len(assets)==10,len(assets)
manifest=[]
for p in assets:
  with Image.open(p) as im:
    assert im.width>=500 and im.height>=400,(p,im.size)
    manifest.append({'path':str(p.relative_to(pub)),'width':im.width,'height':im.height,'bytes':p.stat().st_size,'sha256':hashlib.sha256(p.read_bytes()).hexdigest()})
assert (pub/'gemini-ecommerce-lab-demo.html').exists()
html=(pub/'gemini-ecommerce-lab-demo.html').read_text()
assert '<script src=' not in html and 'rel="stylesheet"' not in html
assert html.count('data:image/webp;base64,')>=10
assert html.index('window.__INLINE_ASSET_MAP__') < html.index('const VisualAssets')
assert 'document.createTreeWalker' in html
(root/'docs/v3-9-image-manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2))
print(json.dumps({'status':'PASS','seven_sections':len(parents),'unchanged_submenu_handlers':sum(map(len,actual.values())),'new_images':len(manifest),'standalone_bytes':len(html.encode())},ensure_ascii=False))
