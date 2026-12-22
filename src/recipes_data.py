"""Daten für den Reiter Rezepte: alle Rezepte, Items, Händler, Beute und Schimmer-Umwandlungen."""
import json,re,os,base64
VN={1:17,2:19,3:20,4:38,5:54,6:107,7:108,8:124,9:142,10:160,11:178,12:207,13:208,14:209,15:227,16:228,17:229,18:353,20:453,21:550,22:588,23:633,24:663,25:227}
SKIP={'RemixSeed','RemixSeedHardmode','RemixSeedEasymode','NeverTrue','DontStarveIsUp','SkyblockIsUp','IsMasterMode'}
GLOBAL={'MechanicalBossesDummyCondition','YoyoCascade','YoyosAmarok','YoyosYelets','YoyosHelFire','SoulOfLight','SoulOfNight','HalloweenWeapons','HalloweenGoodieBagDrop','XmasPresentDrop','LivingFlames','PirateMap'}
PML=[779,782,784,1326,3031,5364]  # Schimmer erst nach dem Mondherrn
SPECIAL={13:('Flasche auf Tisch / Alchemietisch','Placed Bottle / Alchemy Table'),16:('Eisen-/Bleiamboss','Iron/Lead Anvil'),134:('Mithril-/Oreichalkosamboss','Mythril/Orichalcum Anvil'),133:('Adamantit-/Titanschmiede','Adamantite/Titanium Forge'),96:('Kochtopf / Kessel','Cooking Pot / Cauldron')}
def cat(f):
    g=f.get
    if g('pick') or g('axe') or g('hammer') or g('fishingPole') or g('tileWand'):return 'tool'
    if g('ammo') and g('damage'):return 'ammo'
    if g('damage'):return 'weapon'
    if g('accessory'):return 'acc'
    if any(k in f for k in('headSlot','bodySlot','legSlot')):return 'armor' if g('defense') else 'vanity'
    if g('dye') or g('hairDye') or g('paint'):return 'dye'
    if g('mountType'):return 'other'
    if g('healLife') or g('healMana') or (g('buffType') and g('consumable')):return 'potion'
    if g('createTile')==239:return 'mat'
    if g('createWall'):return 'block'
    if g('createTile') is not None:return 'block'
    return 'other'
def recipe_data(I,N,R,D,GR,STN,warn):
    L=lambda f:json.load(open('gamedata/'+f,encoding='utf-8-sig'))
    F,S,ic=L('flags.json'),L('shimmer.json'),L('icons.json')
    ok=lambda i:bool(I[0].get(str(i),{}).get('n'))
    S={int(k):v for k,v in S.items() if ok(k) and ok(v)}
    U=set(S)|set(S.values());XR=[]
    for r in R:
        ing=[]
        for a,q in r['in']:
            g=[x for x in r['g'] if a in GR[str(x)]]
            ing.append([a,q]+g[:1]);U.add(a)
            for x in g:U|=set(GR[str(x)])
        U.add(r['id']);cond=[k[4:] for k in r if k.startswith('need')]
        XR.append([r['id'],r['q'],r['tile'],ing]+([cond] if cond else []))
    first={}
    for i in range(1,6300):
        t=I[0].get(str(i),{}).get('createTile',-1)
        if t>=0:first.setdefault(t,i)
    STN={k:v for k,v in STN.items() if k not in(247,283,304,305)}  # im Tracker (build.py ST) falsch zugeordnet, hier aus createTile
    ST={}
    for t in {r[2] for r in XR}:
        i=first.get(t,0) if t not in STN else 0
        n=SPECIAL.get(t) or STN.get(t) or (I[0][str(i)]['n'],I[1][str(i)]['n'])
        ST[t]=[i,*n]
        if i:U.add(i)
    npc=set();V={}
    for l in open('gamedata/vendors.txt'):
        i,s,p,a=map(int,l.split('|'))
        if i in U and i not in V and s in VN:V[i]=[VN[s],p,a];npc.add(VN[s])
    DR={}
    for n,i,a,b,rate,c in D:
        if i not in U or SKIP&set(c) or GLOBAL&set(c) or any('Key' in x for x in c) or rate<.0005:continue
        ne='IsExpert' not in c;xo='NotExpert' not in c and 'NotMasterMode' not in c
        nm=N[1].get(str(n),{}).get('n')
        if not nm:continue
        md=3 if ne and xo else 1 if ne else 2
        q=DR.setdefault(i,{}).setdefault((nm,md),[n,a,b,rate,md])
        if rate>q[3]:q[3]=rate
        if n>0>q[0]:q[0]=n
    DD={i:[[x[0],x[1],x[2],round(x[3]*100,2),x[4]] for x in sorted(k.values(),key=lambda x:-x[3])[:8]] for i,k in DR.items()}
    for v in DD.values():npc|={x[0] for x in v}
    clean=lambda t:re.sub(r'<[^>]+>|\{[^}]*\}','',t).strip()
    XI={}
    for i in sorted(U):
        if not ok(i):warn.append(f'Rezept-Item ohne Namen {i}');continue
        a,b=I[0][str(i)],I[1][str(i)];o={'n':[a['n'],b['n']],'c':cat(F.get(str(i),{}))}
        if a['rare']:o['r']=a['rare']
        if a['t']:o['t']=[clean(a['t']),clean(b['t'])]
        if a['damage']>0:o.update(d=a['damage'],k=a['crit'])
        if a['defense']>0:o['f']=a['defense']
        f=F.get(str(i),{})
        for k,z in(('pick','p'),('axe','x'),('hammer','h'),('healLife','l'),('healMana','m')):
            if f.get(k):o[z]=f[k]*(5 if k=='axe' else 1)
        if str(i) in ic:o['s']=ic[str(i)]
        else:
            if not os.path.exists(f'sprites/i{i}.png'):warn.append(f'Rezept-Bild fehlt {i} {a["n"]}')
            else:o['s']=''
        if not o.get('s'):
            p=f'sprites/i{i}.png'
            if os.path.exists(p):o['s']=base64.b64encode(open(p,'rb').read()).decode()
        XI[i]=o
    print(len(XR),'Rezepte',len(XI),'Rezept-Items',len(V),'beim Händler',len(DD),'mit Beute')
    return dict(R=XR,I=XI,G=GR,ST=ST,V=V,D=DD,T=S,PML=PML,N={n:[N[0][str(n)]['n'],N[1][str(n)]['n']] for n in npc})
