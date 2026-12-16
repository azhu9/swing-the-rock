import pandas as pd, json, re, unicodedata, subprocess, numpy as np
D='sources/bball-reference-datasets/Data/'; R=lambda f:pd.read_csv(D+f+'.csv')
js=open('sources/caidendowney.github.io/bballGridJS.js',encoding='utf8').read()
# python-dict style literals: pull "'Name': {'34': 'Team , Team '}"
norm=lambda s:re.sub(r'[^a-z]','',re.sub(r'\b(jr|sr|ii|iii|iv)\b\.?','',unicodedata.normalize('NFKD',s).encode('ascii','ignore').decode().lower()))
NUM={}
for m in re.finditer(r"""(?:'([^'\n]+)'|"([^"\n]+)"): \{((?:'\d+': '[^']*'(?:, )?)+)\}""",js):
    n=m[1] or m[2]; d=dict(re.findall(r"'(\d+)': '([^']*)'",m[3])); NUM.setdefault(norm(n),[]).append(d)
print('num players',len(NUM))
EX={'Victor Wembanyama':('1','SAS'),'Chet Holmgren':('7','OKC'),'Amen Thompson':('1','HOU'),'Ausar Thompson':('9','DET'),'Stephon Castle':('5','SAS'),'Cooper Flagg':('32','DAL'),'Brandin Podziemski':('2','GSW'),'Cason Wallace':('22','OKC'),'Toumani Camara':('33','POR'),'Donovan Clingan':('23','POR'),'Trayce Jackson-Davis':('32','GSW'),'Dereck Lively II':('2','DAL'),'Jaime Jaquez Jr.':('11','MIA'),'Brandon Miller':('24','CHO'),'Zach Edey':('14','MEM')}
FR=dict(ATL='ATL STL MLH TRI',BOS='BOS',BRK='BRK NJN NYN NYA NJA',CHI='CHI',CHO='CHO CHA CHH',CLE='CLE',DAL='DAL',DEN='DEN DNA DNR',DET='DET FTW',GSW='GSW SFW PHW',HOU='HOU SDR',IND='IND INA',LAC='LAC SDC BUF',LAL='LAL MNL',MEM='MEM VAN',MIA='MIA',MIL='MIL',MIN='MIN',NOP='NOP NOH NOK',NYK='NYK',OKC='OKC SEA',ORL='ORL',PHI='PHI SYR',PHO='PHO',POR='POR',SAC='SAC KCK KCO CIN ROC',SAS='SAS SAA DLC TEX',TOR='TOR',UTA='UTA NOJ',WAS='WAS WSB CAP BAL CHP CHZ')
F={a:k for k,v in FR.items() for a in v.split()}
ta=R('Team Abbrev'); nm={}; 
for _,r in ta.iterrows(): nm.setdefault(r.team.strip().lower(),r.abbreviation)
full={}
for _,r in ta.iterrows(): full[r.abbreviation]=r.team
miss={}
def team(t):
    t=t.replace('\\r','').strip().lower()
    if 'sixers' in t or '76ers' in t: return 'PHI'
    if t in ('la clippers','los angeles clippers'): return 'LAC'
    f=F.get(nm.get(t)) or {'baltimore wizards':'WAS','capital wizards':'WAS','chicago wizards':'WAS','chicagowizards':'WAS','rochester kings':'SAC','cincinnati kings':'SAC','tri-cities hawks':'ATL','dallas spurs':'SAS','texas spurs':'SAS','new york knicks':'NYK','indiana pacers':'IND','chicago bulls':'CHI'}.get(t)
    if not f: miss[t]=miss.get(t,0)+1
    return f or '?'
ps=R('Player Totals'); ps=ps.sort_values('season',kind='stable'); ps=ps[~ps.team.str.contains(r'^(?:\d+TM|TOT)$',na=False)]
ci=R('Player Career Info').set_index('player_id')
tot=R('Player Totals'); t1=tot[tot.team.str.contains(r'^(?:\d+TM|TOT)$',na=False)|~tot.duplicated(['season','player_id','lg'],keep=False)]
t1=t1.drop_duplicates(['season','player_id','lg'])
adv=R('Advanced'); a1=adv.sort_values('g',ascending=False).drop_duplicates(['season','player_id'])
W="PHW BLB MNL MNL ROC MNL MNL MNL SYR PHW BOS STL BOS BOS BOS BOS BOS BOS BOS BOS PHI BOS BOS NYK MIL LAL NYK BOS GSW BOS POR WSB SEA LAL BOS LAL PHI BOS LAL BOS LAL LAL DET DET CHI CHI CHI HOU HOU CHI CHI CHI SAS LAL LAL LAL SAS DET SAS MIA SAS BOS LAL LAL DAL MIA MIA SAS GSW CLE GSW GSW TOR LAL MIL GSW DEN BOS OKC NYK".split()
L="CHS PHW WSC SYR NYK NYK NYK SYR FTW FTW STL BOS MNL STL STL LAL LAL SFW LAL LAL SFW LAL LAL LAL BAL NYK LAL MIL WSB PHO PHI SEA WSB PHI HOU PHI LAL LAL BOS HOU BOS DET LAL POR LAL POR PHO NYK ORL SEA UTA UTA NYK IND PHI NJN NJN LAL DET DAL CLE LAL ORL BOS MIA OKC SAS MIA CLE GSW CLE CLE GSW MIA PHO BOS MIA DAL IND SAS".split()
assert len(W)==len(L)==80
tms=set(zip(ps.season,ps.team))
for i in range(80):
    for t in (W[i],L[i]): assert (1947+i,t) in tms,(1947+i,t)
aw=R('Player Award Shares'); aw=aw[aw.winner==True]; aw['k']=aw.award.map({'nba mvp':'MVP','nba dpoy':'DPOY','nba roy':'ROY','nba smoy':'6MOY','nba mip':'MIP'}); aw=aw.dropna(subset=['k'])
eo=R('End of Season Teams'); als=R('All-Star Selections'); als=als[als.lg=='NBA'].drop_duplicates(['player_id','season'])
alsn=als.groupby('player_id').size()
dr=R('Draft Pick History'); dr=dr[dr.lg.isin(['NBA','BAA'])].sort_values('season').drop_duplicates('player_id',keep='last').set_index('player_id')
G=t1.groupby('player_id').agg(g=('g','sum'),pts=('pts','sum')); nba=t1[t1.lg!='ABA'].groupby('player_id').agg(g=('g','sum'),pts=('pts','sum'))
# peak score
a1=a1.copy(); glen=a1.groupby('season').g.transform('max').clip(50,82); a1['ws82']=a1.ws/glen*82
sc={}
mvp=aw[aw.k=='MVP'].groupby('player_id').size(); sh=R('Player Award Shares'); sh=sh[sh.award=='nba mvp'].groupby('player_id').share.sum()
an=eo[eo.type=='All-NBA']; anw=an.assign(w=an.number_tm.map({'1st':1,'2nd':.65,'3rd':.45})).groupby('player_id').w.sum()
for pid,d in a1.groupby('player_id'):
    d=d[(d.mp.fillna(1500)>=500)]
    if not len(d): d=a1[a1.player_id==pid]
    ws=d.ws82.fillna(0).nlargest(3); w=ws.sum()/3
    if d.bpm.notna().sum()>=1 and d.season.max()>=1975: 
        b=d.bpm.nlargest(3); b=(b.sum()-2*(3-len(b)))/3
    else:
        p=d.per.fillna(12).nlargest(3).mean(); b=(p-15)*.62
    sc[pid]=w*.55+b*.75+min(sh.get(pid,0),4)*.75+min(anw.get(pid,0),8)*.42+min(alsn.get(pid,0),10)*.18
out=[]
def rng(S):
    q=[]
    for y,t in S:
        for x in q:
            if x[2]==t and x[1]==y-1: x[1]=y; break
        else: q.append([y,y,t])
    return q
gps=ps.groupby('player_id',sort=False); gt=t1.groupby('player_id')
posg=R('Player Totals'); posg=posg[~posg.team.str.contains(r'^(?:\d+TM|TOT)$',na=False)]
posw={}
for pid,p,g in zip(posg.player_id,posg.pos,posg.g):
    if isinstance(p,str):
        for q in re.split('[-,]',p): posw.setdefault(pid,{}).setdefault(q.strip(),0); posw[pid][q.strip()]+=g or 0
P5=['PG','SG','SF','PF','C']; nonum=0
for pid,d in gps:
    if pid not in nba.index: continue
    g=nba.g[pid]; first,last=int(d.season.min()),int(d.season.max())
    if not (g>=150 or (first>=2024 and g>=40)): continue
    c=ci.loc[pid]; name=c.player
    S=[[int(r.season),r.team] for r in d.itertuples()]
    mid={}
    for y,q in d.groupby('season'):
        if len(q)>1:
            tg=q.g.sum() or 1; c0=0; mid[int(y)]=[]
            for r in q.itertuples(): mid[int(y)].append([r.team,round(c0/tg,2),round((c0+r.g)/tg,2)]); c0+=r.g
    lastteam={}
    for y,t in S: lastteam[y]=t
    rings=[y for y,t in lastteam.items() if y<=2026 and W[y-1947]==t]
    lost=[y for y,t in lastteam.items() if y<=2026 and L[y-1947]==t]
    w=posw.get(pid,{}); tw=sum(w.get(p,0) for p in P5) or 1
    pos=[i for i,p in enumerate(P5) if w.get(p,0)/tw>=.12]
    if not pos or not any(p in w for p in P5):
        pos={'G':[0,1],'F':[2,3],'C':[4]}.get(str(c.pos)[0],[2])
    for q in str(c.pos).split('-'):    # second listed position opens the neighbouring slot
        if q=='C' and 4 not in pos and c.ht_in_in>=81: pos.append(4)
    cand=NUM.get(norm(name),[]); nums={}
    frs={F.get(t) for _,t in S}
    best=None
    for q in cand:
        z={}
        for n,ts in q.items():
            z[n]=sorted({team(t) for t in ts.split(',') if t.strip()})
        ov=len({x for v in z.values() for x in v}&frs)
        if ov and (best is None or ov>best[0]): best=(ov,z)
    if best: nums={n:[x for x in v if x in frs] for n,v in best[1].items()}; nums={n:v for n,v in nums.items() if v}
    elif name in EX: nums={EX[name][0]:[EX[name][1]]}
    else: nonum+=1
    o=dict(n=name,f=first,l=last,p=sorted(pos),h=int(c.ht_in_in),b=c.birth_date if isinstance(c.birth_date,str) else '',s=rng(S),r=sc[pid],k=sc[pid]*min(1,g/400))
    if isinstance(c.colleges,str): o['c']=[x.strip() for x in c.colleges.split(',')]
    if pid in dr.index:
        x=dr.loc[pid]; o['d']=[int(x.season),int(x.overall_pick) if x.overall_pick==x.overall_pick else 0,x.tm]
        if 'c' not in o and isinstance(x.college,str): o['c']=[x.college]
    if nums:o['u']=nums
    if mid:o['v']=mid
    if rings:o['w']=rings
    if lost:o['x']=lost
    if alsn.get(pid,0):o['a']=int(alsn[pid])
    q=an[an.player_id==pid]
    if len(q):o['t']=[f"{r.season} {r.number_tm}" for r in q.itertuples()]
    q=eo[(eo.type=='All-Rookie')&(eo.player_id==pid)]
    if len(q):o['o']=int(q.season.iloc[0])
    q=aw[aw.player_id==pid]
    if len(q):o['m']=sorted(set(q.k))
    o['g']=round(nba.pts[pid]/g,1)
    out.append(o)
v=np.array([o['r'] for o in out]); 
from bisect import bisect
xs=np.percentile(v,[0,20,50,75,90,96,99,99.7,100]); ys=[55,62,68,74,81,87,93,96,99]
for o in out:
    o['r']=round(float(np.interp(o['r'],xs,ys)),1)
out.sort(key=lambda o:-o['k'])
for i,o in enumerate(out): o['k']=i
ab=sorted({t for o in out for _,_,t in o['s']})
meta=dict(F={t:F[t] for t in ab if t in F},T={t:full[t] for t in ab})
print(len(out),'nonum',nonum,[o['n'] for o in out if 'u' not in o][:40]); print('unmapped',[t for t in ab if t not in F])
print([(o['n'],o['r']) for o in sorted(out,key=lambda o:-o['r'])[:70]])
dup=pd.Series([o['n'] for o in out]); print('dupe names',list(dup[dup.duplicated()]))
open('data/players.json','w').write('[\n'+',\n'.join(json.dumps(o,ensure_ascii=False,separators=(',',':')) for o in out)+'\n]')
json.dump(meta,open('data/meta.json','w'),separators=(',',':'))
print('miss',miss)
