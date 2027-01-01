"""dist (built for the root of a domain) -> pages, served under /Solara/ on GitHub Pages"""
import os,re,shutil
S=os.path.dirname(os.path.abspath(__file__)); out=S+'/pages'; B='/Solara'
shutil.rmtree(out,ignore_errors=True); shutil.copytree(S+'/dist',out)
open(out+'/.nojekyll','w').close(); open(out+'/robots.txt','w').write('User-agent: *\nDisallow: /\n')
Q=r'(["\'`(]|&quot;)'
for d,_,fs in os.walk(out):
    for f in fs:
        if not f.endswith(('.html','.js','.css')) or 'usda' in f: continue
        p=os.path.join(d,f); s=open(p).read()
        s=re.sub(Q+r'/(plans|calculator|food|consultation)/?(?=[?#"\'`]|&quot;)',lambda m:f'{m[1]}{B}/{m[2]}/',s)
        s=re.sub(Q+r'/(media/|_astro/|favicon\.|apple-touch)',lambda m:f'{m[1]}{B}/{m[2]}',s)
        s=re.sub(Q+r'/(?=\?option=|#)',lambda m:f'{m[1]}{B}/',s)
        s=re.sub(r'(href=["\'])/(?=["\'])',lambda m:f'{m[1]}{B}/',s)
        s=re.sub(r'data-path="[^"]*"',lambda m:m[0].replace(B,''),s)
        if f.endswith('.html'): s=s.replace('</head>','<meta name="robots" content="noindex"></head>',1)
        open(p,'w').write(s)
        for m in re.findall(r'["\'`(]/(?!Solara|/)[a-z_#?][^"\'`) ]{0,40}',s): print('left',f[:30],m)
miss=set()
for d,_,fs in os.walk(out):
    for f in fs:
        if f.endswith('.html'):
            for m in re.findall(r'(?:href|src|poster)="/Solara/([^"#?]*)',open(os.path.join(d,f)).read()):
                t=os.path.join(out,m)
                if not (os.path.isfile(t) or os.path.isfile(t+'/index.html')): miss.add(m)
print('missing',miss)
