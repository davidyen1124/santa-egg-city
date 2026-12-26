# Background music from the local ACE-Step server (MIT, ~/.local/share/ace-step), text only.   python3 tools/music.py [name,name…|all] [seeds]  → .local/music/<name>-<seed>.wav
import json,sys,time,urllib.request,urllib.parse,os
API='http://127.0.0.1:8001'
MIX='recorded in a professional studio, real musicians, rich full modern mix, deep warm bass, wide stereo, punchy live drums'
I='[Intro]\n[Instrumental]\n[Theme - Instrumental]\n[Variation]\n[Theme - Instrumental]\n[Outro]'
S={
 'desk':(88,'F Major',I,f'Sleepy overtime office Christmas comedy, toy piano and kalimba plucking a lazy original holiday tune, muted sleigh bells, soft upright bass, brushed drums, a yawning clarinet, tiny typewriter clicks as percussion, cosy, tired, deadpan humour, {MIX}',False,62,'4'),
 'roof':(158,'D minor',I,f'Frantic Christmas polka chase for a claymation slapstick film, tuba oom-pah, klezmer clarinet and accordion racing, sleigh bells, xylophone runs, slide whistle, clumsy trombone glissandos, stop-and-go hits, hilarious panic, {MIX}',False,62,'4'),
 'planet':(146,'A minor',I,f'Lost taxi driver ska on a winter night, twangy surf guitar lead, off-beat rhythm guitar, walking bass, retro transistor organ, sleigh bells, cowbell, honking brass stabs like car horns, cheeky, driving, confident and wrong, {MIX}',False,62,'4'),
 'house':(112,'G Major',I,f'Tug-of-war folk comedy, heavy tuba and bass drum heave-ho groove, banjo and accordion, stomping feet and hand claps, men grunting hey on the beat, fiddle slides stretching like rubber, sleigh bells, village band out of breath, {MIX}',False,62,'4'),
 'tree':(174,'C minor',I,f'Big band Christmas avalanche, roaring brass, tom-tom jungle drums, slapped double bass, wild xylophone, sleigh bells, screaming trumpets, police whistle, samba breaks, cartoon disaster getting bigger and bigger, {MIX}',False,62,'4'),
 'mouth':(100,'E minor',I,f'Wobbly funk inside a giant mouth, rubbery synth bass, jaw harp, bassoon, bongos, finger snaps, plucky pizzicato, wet squelchy percussion, sneaky, gross and funny, faint sleigh bells far away, {MIX}',False,62,'4'),
 'finale':(80,'D Major',I,f'Heartwarming Christmas film finale, full string orchestra, church bells, celesta, children choir humming wordless ahs, french horns, soft sleigh bells, golden, sincere, slowly rising, goosebumps, {MIX}',False,62,'4'),
 'freeze':(62,'B minor',I,f'Frozen silence, a lonely music box and glass harmonica playing a slow broken holiday tune, icy celesta, deep cold pad, long reverb, sparse, beautiful, slightly embarrassed, deadpan ending, {MIX}',False,62,'4'),
}
def post(p,d):
    r=urllib.request.Request(API+p,json.dumps(d).encode(),{'Content-Type':'application/json'}); return json.load(urllib.request.urlopen(r,timeout=60))
names=sys.argv[1].split(',') if len(sys.argv)>1 and sys.argv[1]!='all' else list(S); seeds=[int(x) for x in (sys.argv[2] if len(sys.argv)>2 else '11,12').split(',')]
os.makedirs('.local/music',exist_ok=True); T={}
for n in names:
    bpm,key,ly,cap,sung,sec,sig=S[n]
    if all(os.path.exists(f'.local/music/{n}-{s}.wav') for s in seeds): continue
    for s in seeds:
        r=post('/release_task',dict(prompt=cap,lyrics=ly,thinking=True,use_cot_caption=False,use_cot_language=False,vocal_language='zh' if sung else 'unknown',bpm=bpm,key_scale=key,time_signature=sig,audio_duration=sec,inference_steps=8,use_random_seed=False,seed=s,batch_size=1,audio_format='wav',task_type='text2music'))
        T[r['data']['task_id']]=(f'{n}-{s}',time.time())
t0=time.time()
while T:
    time.sleep(3)
    for d in post('/query_result',dict(task_id_list=list(T)))['data']:
        if d['status']==0: continue
        n,_=T.pop(d['task_id'])
        try: r=json.loads(d['result'])[0]
        except Exception: r={}
        if d['status']==1 and r.get('file'):
            open(f'.local/music/{n}.wav','wb').write(urllib.request.urlopen(API+r['file'],timeout=120).read()); print(n,'ok',round(time.time()-t0),'s',(r.get('metas') or {}),flush=True)
        else: print(n,'FAILED',str(d)[:300],flush=True)
