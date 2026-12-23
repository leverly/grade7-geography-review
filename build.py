from pathlib import Path
import json,base64
def enc(file):
    return base64.b64encode(Path(file).read_bytes()).decode()
def img(file):
    return 'data:image/'+('jpeg' if str(file).endswith('jpg') else 'png')+';base64,'+enc(file)
assets={p.stem:img(p) for p in Path('assets').glob('*') if p.suffix in ('.png','.jpg')}
assets.update({p.stem:img(p) for p in Path('assets/pages').glob('*.jpg')})
assets['land']=enc('assets/land.bin')
def src(file):return Path('src',file).read_text()
folder=Path('assets/icons')
icons={f.stem:f.read_text() for f in sorted(folder.glob('*.svg'))}
js='\n'.join(src(f+'.js') for f in ['course','practice','exam','model','fig','labs','hands','game','app'])
file='''<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#060f20"><title>地理星球 · 七年级地理期末满分冲刺</title><style>'''+src('style.css')+'\n'+src('interactive.css')+'\n'+src('hands.css')+'''</style></head><body><div id="sky"></div><header></header><main></main><dialog></dialog><div id="toast" role="status"></div><script>
'use strict';
const A='''+json.dumps(assets)+''',icons='''+json.dumps(icons)+''';
'''+js+'''</script><!-- '''+(folder/'LICENSE').read_text()+''' --></body></html>'''
Path('七年级地理·期末满分冲刺.html').write_text(file)
# Keep large images out of the online entry point.
media={p.stem:p.as_posix() for p in Path('assets').rglob('*') if p.suffix in ('.jpg','.png')}
media['land']=assets['land']
online=file.replace(json.dumps(assets), json.dumps(media,sort_keys=True),1)
Path('index.html').write_text(online)
print('Offline and online bytes:',len(file.encode()),len(online.encode()))
