# -*- coding: utf-8 -*-
"""
边界测试（攻击性）：专挑 test_api.py 没覆盖的缝，验证「不会突破边界」。
重点回归：bcrypt 72 字节上限——超长中文密码注册/登录必须是 4xx，不能 500。

用法：先启动 uvicorn（端口 8011），再 python3 test_boundary.py
"""
import json
import urllib.request
import urllib.error
import time
import base64
import hmac
import hashlib
import sys

BASE = "http://127.0.0.1:8011"
PASS = 0
FAIL = 0


def req(method, path, body=None, token=None, raw_auth=None, timeout=5):
    data = json.dumps(body, ensure_ascii=False).encode() if body is not None else None
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = "Bearer " + token
    if raw_auth is not None:
        headers["Authorization"] = raw_auth
    r = urllib.request.Request(BASE + path, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(r, timeout=timeout) as resp:
            return resp.status, resp.read().decode()[:300]
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode()[:300]
    except Exception as e:
        return -1, str(e)[:200]


def ck(name, cond, detail=""):
    global PASS, FAIL
    if cond:
        PASS += 1
        print(f"  ✓ {name}")
    else:
        FAIL += 1
        print(f"  ✗ {name}  → {detail}")


def b64u(raw):
    return base64.urlsafe_b64encode(raw).rstrip(b"=").decode()


def mk_expired_token(uid):
    hd, pl = {"alg": "HS256", "typ": "JWT"}, {"uid": uid, "iat": 1, "exp": 2}
    h = b64u(json.dumps(hd, separators=(",", ":")).encode())
    p = b64u(json.dumps(pl, separators=(",", ":")).encode())
    sig = b64u(hmac.new(b"dev-only-secret-change-me", f"{h}.{p}".encode(), hashlib.sha256).digest())
    return f"{h}.{p}.{sig}"


stamp = str(int(time.time()))[-6:]
name = "atk_" + stamp

print("=== 注册/登录 字节边界 ===")
s, d = req("POST", "/api/register", {"name": "cn" + stamp, "password": "密" * 30})
ck("中文超长密码(30汉字=90字节)注册 → 422 而非 500", s == 422, (s, d))
s, d = req("POST", "/api/register", {"name": "a" * 21, "password": "pass1234"})
ck("超长用户名 → 422", s == 422, (s, d))
s, d = req("POST", "/api/register", {"name": "   ", "password": "pass1234"})
ck("纯空格用户名 → 422", s == 422, (s, d))
s, d = req("POST", "/api/register", {"name": name, "password": "pass1234"})
ck("正常账号注册成功", s == 200, (s, d))

print("=== 鉴权边界 ===")
_, lg = req("POST", "/api/login", {"name": name, "password": "pass1234"})
tk = json.loads(lg)["token"]
ck("超长中文密码登录 → 422 而非 500",
   req("POST", "/api/login", {"name": name, "password": "密" * 30})[0] == 422)
ck("超长英文密码登录 → 422 而非 500",
   req("POST", "/api/login", {"name": name, "password": "x" * 200})[0] == 422)
ck("过期 token → 401", req("GET", "/api/save?slot=1", token=mk_expired_token(1))[0] == 401)
ck("畸形 Authorization → 401",
   req("GET", "/api/save?slot=1", raw_auth="Basic abc")[0] == 401)
ck("空 Bearer → 401", req("GET", "/api/save?slot=1", raw_auth="Bearer ")[0] == 401)

print("=== 存档边界 ===")
ck("越界 slot=99 → 不 500", req("GET", "/api/save?slot=99", token=tk)[0] in (404, 422))
ck("负数 slot=-1 → 不 500", req("GET", "/api/save?slot=-1", token=tk)[0] in (404, 422))
ck("snapshot 塞巨额 money → 200（客户端不可信，verify 另管）",
   req("PUT", "/api/save", {"slot": 1, "snapshot": {"money": 9e18}, "revision": 1}, token=tk)[0] == 200)
ck("嵌套 snapshot → 不 500",
   req("PUT", "/api/save", {"slot": 2, "snapshot": {"a": {"b": {"c": [1, 2, 3]}}}, "revision": 1}, token=tk)[0] == 200)

print("=== 埋点边界 ===")
ck("空 items → 200 count=0", req("POST", "/api/events", {"items": []}, token=tk)[0] == 200)
ck("超量 items(51) → 422",
   req("POST", "/api/events", {"items": [{"key": "k", "day": 1, "money": 0}] * 51}, token=tk)[0] == 422)
ck("负数 money 埋点 → 422",
   req("POST", "/api/events", {"items": [{"key": "k", "day": 1, "money": -5}]}, token=tk)[0] == 422)
ck("负数 day 埋点 → 422",
   req("POST", "/api/events", {"items": [{"key": "k", "day": -1, "money": 0}]}, token=tk)[0] == 422)
ck("超长 key(65) → 422",
   req("POST", "/api/events", {"items": [{"key": "k" * 65, "day": 1, "money": 0}]}, token=tk)[0] == 422)

print("=== verify 边界 ===")
ck("负数 money → 不误报",
   json.loads(req("GET", "/api/verify?money=-999&day=1", token=tk)[1]).get("suspicious") is False)
ck("day=0 除零 → 不 500", req("GET", "/api/verify?money=1&day=0", token=tk)[0] == 200)
ck("临界值(5亿/天) → 不崩", req("GET", "/api/verify?money=500000000&day=1", token=tk)[0] == 200)

print(f"\n{PASS} passed, {FAIL} failed / 共 {PASS + FAIL}")
sys.exit(1 if FAIL else 0)
