"""Build GitHub Pages and the offline map from the same course and media."""
from pathlib import Path
from base64 import b64encode
import json

folder = Path(__file__).resolve().parent
root = folder.parent
assets = root / 'assets'

def read(name):
    return (folder / name).read_text(encoding='utf-8')

def src(name):
    return (root / 'src' / (name + '.js')).read_text(encoding='utf-8')

def encoded(path):
    return b64encode(path.read_bytes()).decode('ascii')

def image(path):
    kind = 'jpeg' if path.suffix == '.jpg' else 'png'
    return f'data:image/{kind};base64,' + encoded(path)

def section(text, start, end):
    a = text.index(start)
    return text[a:text.index(end, a)]

# Import only the shared primitives. Navigation and progress live in the map.
app = src('app')
core = (app[:app.index('const logo=')].replace('geo-stars-202612-v1', 'geo-field-v1')
        + section(app, 'function sound()', 'let matches=')
        + section(app, 'function stars()', 'function home()')
        + section(app, 'function cue(', 'function lesson('))
activities = src('hands')
activities = activities[:activities.index(' function menu(){')] + """
 return {display,count:Object.keys(activities).length,title:(v,j)=>activities[taskKey(v,j)]?.[0]}
})()
"""
labs = src('labs')
labs = (labs[:labs.index('function labHub(')]
        + section(labs, 'function labLink(', '<div class="row between">${fromHub?')
        + """<div class="row between">${btn('返回考点','modal.close()','plain','arrow-left')}
 ${btn('练本考点','topicQuiz(section,pos)','ghost','clipboard-check')}"""
        + labs[labs.index('</div></section>`)', labs.index('function openLab(')):])
labs = labs.replace('openLab(k,fromHub=false)', 'openLab(k)')
games = src('game')
games = (games[:games.index('function practiceHub(')]
         .replace('state.where=[i,-1]', 'state.where=[i,pos]')
         .replace('随堂检测', '本考点练习')
         .replace('`quiz(${i})`', '`topicQuiz(${i},${pos})`'))
# Reuse the question data alone. Existing practice IDs stay stable.
questions = section(src('exam'), 'const choicesExam=', 'const examMax=')
questions = questions.replace('choicesExam', 'moreChoices').replace('examnet', 'routeNet')
practice = questions + src('practice').replace('const bank=', """
moreChoices.forEach(q=>extras.push({...q,id:'route-'+q.mi+'-'+q.si,tag:'读题应用'}))
const bank=""")
pictures = [assets / 'earth.jpg', assets / 'clouds.png', *sorted((assets / 'pages').glob('*.jpg'))]
media = {p.stem: image(p) for p in pictures}
map_path = folder / 'islands.png'
map_data = image(map_path)
media['land'] = encoded(assets / 'land.bin')
icons = {p.stem: p.read_text() for p in sorted((assets / 'icons').glob('*.svg'))}
style = '\n'.join(read(name) for name in
                  ['../src/style.css', '../src/interactive.css', '../src/hands.css', 'field.css'])
scripts = '\n'.join([src('course'), practice, src('model'), src('fig').replace('examnet', 'routeNet'),
                     labs, activities, games, core,
                     *(read(name+'.js') for name in ['atlas', 'missions', 'ridge', 'gear', 'points', 'field'])])
page = f"""<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#103f3d"><title>远征地图 · 七上地理期末备考</title>
<style>{style}</style></head><body><div id="sky"></div><header></header><main></main>
<dialog></dialog><div id="toast" role="status"></div><script>
'use strict';
const A={json.dumps(media)},icons={json.dumps(icons)};
const islands="{map_data}";
{scripts}
</script><!-- {(assets / 'icons' / 'LICENSE').read_text()} --></body></html>"""
target = root / '地理远征·七上期末考察站.html'
target.write_text(page, encoding='utf-8')
print(target.name, target.stat().st_size)

# Paths stay relative to index.html so the site also works under a project subpath.
urls = {p.stem: p.relative_to(root).as_posix() for p in pictures}
urls['land'] = media['land']
map_url = map_path.relative_to(root).as_posix()
online = page.replace(json.dumps(media), json.dumps(urls), 1).replace(map_data, map_url, 1)
online = online.replace('<head>', f'<head><link rel="preload" as="image" href="{map_url}">', 1)
entry = root / 'index.html'
entry.write_text(online, encoding='utf-8')
print(entry.name, entry.stat().st_size)
