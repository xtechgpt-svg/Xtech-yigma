import json
t=open('src/template.html',encoding='utf8').read()
seed=json.load(open('seed.json',encoding='utf8'))
t=t.replace('/*ENGINE*/',open('src/engine.js',encoding='utf8').read())
t=t.replace('/*SEED*/',json.dumps(seed,ensure_ascii=False,separators=(',',':')))
DATE_M,DATE_A='02.12.2026','09.12.2026'
t=t.replace('/*SEED_DATE*/',max(DATE_M,DATE_A,key=lambda d:d[6:]+d[3:5]+d[:2]))
t=t.replace('/*FPS*/',open('src/fps.js',encoding='utf8').read())
t=t.replace('/*SPEC*/',open('src/spec.js',encoding='utf8').read())
t=t.replace('/*APP*/',open('src/app.js',encoding='utf8').read())
t=t.replace('/*DATE_M*/',DATE_M).replace('/*DATE_A*/',DATE_A)
import os; os.makedirs('dist',exist_ok=True)
open('dist/index.html','w',encoding='utf8').write(t)
print(len(t))
