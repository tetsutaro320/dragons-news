#!/usr/bin/env python3
"""試合中の点数をNPB公式から読んで、友達用ページの保存先(Firestore)へ書く。GitHub Actionsが動かす。
使い方: python3 -I live.py <data.json>            ドラゴンズの試合は90秒おき、セ・リーグのほかの試合は3分おき。全部終わるまで
        python3 -I live.py --once YYYY-MM-DD      その日の試合を1回だけ（確認用）"""
import html, json, re, sys, time, urllib.request
from datetime import datetime, timedelta, timezone
JST = timezone(timedelta(hours=9)); KEY = 'v_20000501_1'; KEY2 = 'v_20000501_2'   # 1=ドラゴンズの試合 2=セ・リーグのほかの試合
FS = 'https://firestore.googleapis.com/v1/projects/dragons-news-7e4c4/databases/(default)/documents/kiroku/all?updateMask.fieldPaths='
def get(u):
    r = urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0 (compatible; score-check)'})
    return urllib.request.urlopen(r, timeout=20).read().decode('utf-8', 'replace')
tx = lambda s: html.unescape(re.sub(r'<[^>]*>', '', s)).strip()
def find(day):
    y, m, d = day.split('-'); out = ''
    for u in (f'https://npb.jp/games/{y}/schedule_{m}_detail.html', f'https://npb.jp/preseason/{y}/schedule_detail.html', f'https://npb.jp/interleague/{y}/schedule_detail.html'):
        try: out += get(u)
        except Exception: pass
        if h := re.search(rf'/scores/{y}/{m}{d}/(?:d-\w+|\w+-d)-\d+/', out): return 'https://npb.jp' + h[0]
def read(s, home):
    """試合ページ → {st, us, them, in, end}。始まっていなければNone"""
    info = re.search(r'(?s)<p class="game_info">(.*?)</p>', s); info = tx(info[1]) if info else ''
    t = re.search(r'(?s)<table id="tablefix_ls">(.*?)</table>', s); R = []
    for k in ('top', 'bottom'):
        r = t and re.search(rf'(?s)<tr class="{k}">(.*?)</tr>', t[1])
        c = [(a, tx(b)) for a, b in re.findall(r'(?s)<td([^>]*)>(.*?)</td>', r[1])] if r else []
        inn = [v for a, v in c if 'total' not in a]; tot = next((v for a, v in c if 'total-1' in a), '')
        num = [re.sub(r'\D', '', v) for v in inn]
        while num and not num[-1] and inn[len(num)-1] not in ('x', 'X'): num.pop()
        R.append((inn[:len(num)], int(tot) if tot.isdigit() else sum(int(v) for v in num if v)))
    if re.search('中止|ノーゲーム', info): return {'st': '中止', 'us': 0, 'them': 0, 'in': [[], []], 'end': 2}
    a, b = R
    if not a[0]: return None
    end = 1 if re.search('試合終了|コールド|ゲームセット', info) else 0
    m = re.search(r'(\d+)回\s*(表|裏)', info)
    st = '試合終了' if end else f'{int(m[1])}回{m[2]}' if m else f"{len(a[0])}回{'裏' if len(b[0]) >= len(a[0]) else '表'}"
    if home: a, b = b, a
    return {'st': st, 'us': a[1], 'them': b[1], 'in': [a[0][:15], b[0][:15]], 'end': end}
def subs(s, home):
    """成績のページ → 途中から出た選手 [中日, 相手]（1人は [打順, 守備, 選手番号, 名前]）と、きょうの打撃 {選手番号: [打数, 安打, 本塁打, 打点]}"""
    out, bat = [], {}; num = lambda v: int(v) if v.isdigit() else 0
    for k in ('b', 't') if home else ('t', 'b'):
        part = lambda i: s.split(f'id="{i}"', 1)[1].split('id="tablefix', 1)[0] if f'id="{i}"' in s else ''
        L, seen, no = [], set(), ''
        for r in re.findall(r'(?s)<tr\b.*?</tr>', part(f'tablefix_{k}_b')):
            c = [tx(x) for x in re.findall(r'(?s)<t[dh][^>]*>(.*?)</t[dh]>', r)]; i = re.search(r'players/(\d{8})', r)
            if not i or len(c) < 3: continue
            no = c[0] or no; seen.add(i[1])
            if len(c) > 7 and any(x not in ('-', '') for x in c[8:]): bat[i[1]] = [num(c[3]), num(c[5]), sum('本' in x for x in c[8:]), num(c[6])]
            if not re.match(r'[(（]', c[1]): L.append([no, c[1], i[1], c[2]])      # スタメンの守備は (二) のようにかっこ付き
        for n, (i, nm) in enumerate(re.findall(r'(?s)players/(\d{8})[^>]*>(.*?)</a>', part(f'tablefix_{k}_p'))):
            if n and i not in seen: L.append(['', '投', i, tx(nm)]); seen.add(i)     # DHの試合では、投手は打者の表に出ない
        out.append(L[:20])
    return out, bat
def put(v, key=KEY):
    body = json.dumps({'fields': {key: {'stringValue': json.dumps(v, ensure_ascii=False, separators=(',', ':'))}}}).encode()
    urllib.request.urlopen(urllib.request.Request(FS + key, data=body, method='PATCH', headers={'Content-Type': 'application/json'}), timeout=20).read()
SUB = {}
def step(day, u):
    home = bool(re.search(r'/d-\w+-\d+/$', u)); r = read(get(u), home)
    if r and r['end'] != 2:
        try: SUB[u] = subs(get(u + 'box.html'), home)
        except Exception as e: print('途中出場を読めない:', e, flush=True)
        if SUB.get(u): r['sub'], r['bat'] = SUB[u]
    if r: put({'d': day, 'home': int(home), 'u': u, 'at': int(time.time()*1000), **r}); print(datetime.now(JST).strftime('%H:%M'), r['st'], r['us'], '-', r['them'], flush=True)
    return r
TEAM = {'巨人': 'giants', '阪神': 'tigers', 'DeNA': 'baystars', 'ＤｅＮＡ': 'baystars', '広島': 'carp', 'ヤクルト': 'swallows', '中日': 'dragons', 'ソフトバンク': 'hawks', '日本ハム': 'fighters', 'ロッテ': 'marines', '楽天': 'eagles', 'オリックス': 'buffaloes', '西武': 'lions'}
CL = {'giants', 'tigers', 'baystars', 'carp', 'swallows'}
def others(day):
    """その日の、ドラゴンズ以外のセ・リーグの試合。[{h, a, t, u, off}]"""
    y, m, d = day.split('-'); L, ok = [], False
    for u in (f'https://npb.jp/games/{y}/schedule_{m}_detail.html', f'https://npb.jp/preseason/{y}/schedule_detail.html', f'https://npb.jp/interleague/{y}/schedule_detail.html'):
        try: s = re.sub(r'(?s)<!--.*?-->', '', get(u)); ok = True
        except Exception: continue
        cur = ''
        for r in re.findall(r'(?s)<tr\b[^>]*>.*?</tr>', s):
            i = re.match(r'<tr id="date(\d\d)(\d\d)"', r) or re.search(r'<t[hd][^>]*>\s*(\d{1,2})/(\d{1,2})', r)
            if i: cur = f'{int(i[1]):02d}{int(i[2]):02d}'
            if cur != m + d: continue
            c = lambda k: tx(x[1]) if (x := re.search(rf'(?s)<div class="{k}"[^>]*>(.*?)</div>', r)) else ''
            h, a = TEAM.get(c('team1')), TEAM.get(c('team2')); l = re.search(rf'/scores/{y}/{m}{d}/\w+-\w+-\d+/', r)
            if not h or not a or 'dragons' in (h, a) or not CL & {h, a} or any(g['h'] == h and g['a'] == a and g['t'] == c('time') for g in L): continue
            L.append({'h': h, 'a': a, 't': c('time'), 'u': 'https://npb.jp' + l[0] if l else '', 'off': '中止' in tx(r) and not c('score1').isdigit()})
    if not ok: raise OSError('日程のページを読めない')
    return L
def step2(day, done):
    """ほかの試合を読んで書く。全部終わっていればTrue。doneは終わった試合の覚え"""
    G, L = [], others(day)
    for g in L:
        k = g['h'] + g['a'] + g['t']; r = done.get(k)
        if not r:
            try: r = {'st': '中止', 'us': 0, 'them': 0, 'end': 2} if g['off'] else read(get(g['u']), True) if g['u'] else None
            except Exception as e: print('読めない:', g['u'], e, flush=True); r = {'st': '', 'us': 0, 'them': 0, 'end': -1}
            if r and r['end'] > 0: done[k] = r
        G.append([g['h'], g['a'], *((r['us'], r['them'], r['st'], r['end']) if r else (0, 0, '', 0)), g['t'], g['u']])
    if G: put({'d': day, 'at': int(time.time()*1000), 'g': G}, KEY2); print(datetime.now(JST).strftime('%H:%M'), 'ほか', [f'{g[0]} {g[2]}-{g[3]} {g[1]} {g[4] or g[6]}' for g in G], flush=True)
    return all(g[5] > 0 for g in G)
if __name__ == '__main__':
    if sys.argv[1] == '--once':
        day = sys.argv[2]; u = find(day); print(u); r = u and step(day, u); step2(day, {}); sys.exit(0 if r else '点数を読めない')
    now = datetime.now(JST); day = now.strftime('%Y-%m-%d'); D = json.load(open(sys.argv[1], encoding='utf-8'))
    g = next((g for g in D['games'] if g['d'] == day and not g.get('off')), None)
    try: O = others(day)
    except Exception as e: O = []; print('ほかの試合を読めない:', e)
    if not g and not O: sys.exit(print('きょうは試合なし'))
    def at(t): h, m = map(int, (t if re.fullmatch(r'\d{1,2}:\d\d', t or '') else '18:00').split(':')); return now.replace(hour=h, minute=m, second=0)
    S = ([at(g.get('time'))] if g else []) + [at(o['t']) for o in O]; mine = at(g.get('time')) if g else None
    if now < min(S) - timedelta(minutes=75): sys.exit(print('まだ早い'))
    if now > max(S) + timedelta(hours=6): sys.exit(print('もう遅い'))
    until, u, bad, n, done = min(max(S) + timedelta(hours=6), now + timedelta(minutes=345)), None, 0, 0, {}
    ok1, ok2 = not g or bool(g.get('score')), not O          # 終わったか
    first = min([at(o['t']) for o in O], default=None)
    while datetime.now(JST) < until and not (ok1 and ok2):
        t = datetime.now(JST)
        try:
            if not ok1 and t >= mine - timedelta(minutes=2):
                u = u or find(day); r = u and step(day, u); ok1 = bool(r and r['end']); bad = 0
        except Exception as e:
            bad += 1; print('読めない:', e, flush=True)
            if bad > 20: print('20回続けて読めないので、ドラゴンズの試合はやめる'); ok1 = True
        try:
            if not ok2 and (n == 0 or n % 2 == 0 and t >= first - timedelta(minutes=2)): ok2 = step2(day, done)
        except Exception as e: print('ほかの試合を読めない:', e, flush=True)
        n += 1
        if not (ok1 and ok2): time.sleep(90)
    if bad > 20: sys.exit(1)
