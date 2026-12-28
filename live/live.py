#!/usr/bin/env python3
"""試合中の点数をNPB公式から読んで、友達用ページの保存先(Firestore)へ書く。GitHub Actionsが動かす。
使い方: python3 -I live.py <data.json>            きょうの試合が終わるまで90秒おき
        python3 -I live.py --once YYYY-MM-DD      その日の試合を1回だけ（確認用）"""
import html, json, re, sys, time, urllib.request
from datetime import datetime, timedelta, timezone
JST = timezone(timedelta(hours=9)); KEY = 'v_20000501_1'
FS = 'https://firestore.googleapis.com/v1/projects/dragons-news-7e4c4/databases/(default)/documents/kiroku/all?updateMask.fieldPaths=' + KEY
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
def put(v):
    body = json.dumps({'fields': {KEY: {'stringValue': json.dumps(v, ensure_ascii=False, separators=(',', ':'))}}}).encode()
    urllib.request.urlopen(urllib.request.Request(FS, data=body, method='PATCH', headers={'Content-Type': 'application/json'}), timeout=20).read()
def step(day, u):
    home = bool(re.search(r'/d-\w+-\d+/$', u)); r = read(get(u), home)
    if r: put({'d': day, 'home': int(home), 'u': u, 'at': int(time.time()*1000), **r}); print(datetime.now(JST).strftime('%H:%M'), r['st'], r['us'], '-', r['them'], flush=True)
    return r
if __name__ == '__main__':
    if sys.argv[1] == '--once':
        u = find(sys.argv[2]); print(u); r = u and step(sys.argv[2], u); sys.exit(0 if r else '点数を読めない')
    now = datetime.now(JST); day = now.strftime('%Y-%m-%d'); D = json.load(open(sys.argv[1], encoding='utf-8'))
    g = next((g for g in D['games'] if g['d'] == day and not g.get('off')), None)
    if not g: sys.exit(print('きょうは試合なし'))
    if g.get('score'): sys.exit(print('もう結果が入っている'))
    h, mi = map(int, (g.get('time') or '18:00').split(':')); st = now.replace(hour=h, minute=mi, second=0)
    if now < st - timedelta(minutes=75): sys.exit(print('まだ早い'))
    if now > st + timedelta(hours=6): sys.exit(print('もう遅い'))
    while datetime.now(JST) < st - timedelta(minutes=2): time.sleep(30)
    until, u, bad = min(st + timedelta(hours=6), now + timedelta(minutes=345)), None, 0
    while datetime.now(JST) < until:
        try:
            u = u or find(day); r = u and step(day, u); bad = 0
            if r and r['end']: break
        except Exception as e:
            bad += 1; print('読めない:', e, flush=True)
            if bad > 20: sys.exit('20回続けて読めないので、やめる')
        time.sleep(90)
