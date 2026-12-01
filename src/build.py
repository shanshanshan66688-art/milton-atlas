import re
t=open('template.html').read()
import glob
data=open('data.js').read()+'\n'+open('catalog.js').read()+'\n'+''.join(open(f).read()+'\n' for f in sorted(glob.glob('topics/*.js')))
t=t.replace('/*DATA*/',data)
for k,f in (('MODELS','models.js'),('APP','app.js')):
    t=t.replace('/*%s*/'%k,open(f).read())
import glob
alt=''.join(open(f).read()+'\n' for f in sorted(glob.glob(('gemini' if __import__('os').path.isdir('gemini') else '/home/claude/gemini')+'/*_model.js')))
t=t.replace('/*ALT*/',alt)
open('index.html','w').write(t)
# local test copy
l='<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body>'+t+'</body></html>'
l=l.replace('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js','node_modules/three/build/three.min.js').replace('https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js','node_modules/three/examples/js/controls/OrbitControls.js')
l=re.sub(r'<link rel="stylesheet"[^>]*>','',l)
open('local.html','w').write(l)
