#!/usr/bin/env python3
# 箱中有宝 · 埋点看板：python3 埋点看板.py
# 数据源是公开计数器 abacus（只有累加计数，无明细），键值口径见 README「埋点口径」。
import json
import urllib.request
from datetime import datetime

NS = 'bbt-v56-9k2mq4thz'
HOST = f'https://abacus.jasoncameron.dev/get/{NS}'

# (键, 说明)。唯一型每人只计 1 次；频次型每次发生 +1。
FUNNEL = [
    ('pageview',        '有效访问（动过手）'),
    ('boot_done',       '走完开局签契约'),
    ('first_auction',   '打过第一场拍卖'),
    ('first_win',       '拍下第一件货'),
    ('first_museum',    '第一件入馆'),
    ('day_reach_3',     '活到第 3 天'),
    ('day_reach_7',     '活到第 7 天'),
    ('day_reach_14',    '活到第 14 天'),
    ('day_reach_30',    '活到第 30 天'),
    ('day_reach_50',    '活到第 50 天'),
    ('day_reach_74',    '活到第 74 天（图鉴见底节点）'),
    ('day_reach_100',   '活到第 100 天'),
]
MILESTONES = [
    ('museum_10', '馆藏 10 件'),
    ('museum_20', '馆藏 20 件'),
    ('museum_40', '馆藏 40 件'),
    ('museum_80', '馆藏 80 件'),
    ('econ_trial_on', '用过试营业（看广告爽版）'),
]
DAILY = [
    ('inc_neg', '日净收入 <0（亏钱日）'),
    ('inc_u1',  '0~1 万'),
    ('inc_u3',  '1~3 万'),
    ('inc_u10', '3~10 万'),
    ('inc_u30', '10~30 万'),
    ('inc_u30p','≥30 万'),
    ('nw_a',    '净资产 <1 万'),
    ('nw_b',    '1~10 万'),
    ('nw_c',    '10~50 万'),
    ('nw_d',    '50~200 万'),
    ('nw_e',    '≥200 万'),
    ('auc_p0',  '当日拍卖 0 场'),
    ('auc_p1',  '当日 1 场'),
    ('auc_p2',  '当日 2 场'),
    ('auc_p3',  '当日 3 场以上'),
]


def fetch(k):
    try:
        with urllib.request.urlopen(f'{HOST}/{k}', timeout=10) as r:
            v = json.loads(r.read().decode()).get('value')
            return int(v) if v is not None else 0
    except Exception:
        return None  # 该键还没被上报过


def pct(a, b):
    try:
        return f'{a / b * 100:.0f}%'
    except Exception:
        return '  -'


def main():
    print(f'箱中有宝 · 埋点看板  （{datetime.now():%Y-%m-%d %H:%M}）\n')
    print('== 漏斗（唯一型：每台设备只计 1 次） ==')
    base = None
    for k, label in FUNNEL:
        v = fetch(k)
        if v is None:
            print(f'  {label:<24} -')
            continue
        if base is None:
            base = v
        print(f'  {label:<24} {v:>6}   转化 {pct(v, base)}')
    print('\n== 里程碑 ==')
    for k, label in MILESTONES:
        v = fetch(k)
        print(f'  {label:<24} {"-" if v is None else v}')
    print('\n== 分布（频次型：每天/每次累加，看形状不看总量） ==')
    rows = [(k, l, fetch(k)) for k, l in DAILY]
    total = sum(v for _, _, v in rows if v) or 1
    for k, label, v in rows:
        bar = '' if not v else '#' * max(1, int(v / total * 30))
        print(f'  {label:<24} {("-" if v is None else v):>6}  {bar}')
    print('\n说明：唯一型键从未上报时显示 -；分布行的总和为全部结算日次数。')


if __name__ == '__main__':
    main()
