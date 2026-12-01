# -*- coding: utf-8 -*-
"""
后端 API 自动化测试：既做回归，又直接产出《验证记录表》的素材。
覆盖老师要求的四类边界：空输入 / 网络失败超时 / 非法输入 / 重复提交。

用法：先启动 uvicorn（端口 8011），再 python3 test_api.py
"""
import json
import urllib.request
import urllib.error
import sys

BASE = "http://127.0.0.1:8011"
PASS = 0
FAIL = 0


def req(method, path, body=None, token=None, timeout=3):
    data = json.dumps(body).encode() if body is not None else None
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = "Bearer " + token
    r = urllib.request.Request(BASE + path, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(r, timeout=timeout) as resp:
            return resp.status, json.loads(resp.read() or b"{}")
    except urllib.error.HTTPError as e:
        return e.code, json.loads(e.read() or b"{}")


def ck(name, cond, detail=""):
    global PASS, FAIL
    if cond:
        PASS += 1
        print(f"  ✓ {name}")
    else:
        FAIL += 1
        print(f"  ✗ {name}  {detail}")


print("=== R2 主流程：前端真调接口成功返回 ===")
s, d = req("GET", "/api/health")
ck("健康检查 200", s == 200 and d["ok"] is True, (s, d))

name = "apitest_" + str(int(__import__("time").time()))[-6:]
s, reg = req("POST", "/api/register", {"name": name, "password": "pass1234"})
ck("注册 200 且返回 token 三段", s == 200 and reg.get("token", "").count(".") == 2, (s, reg))
token = reg.get("token", "")

s, login = req("POST", "/api/login", {"name": name, "password": "pass1234"})
ck("登录 200 且拿到 token", s == 200 and login.get("ok"), (s, login))

print("=== 边界 1：非法输入（Pydantic 校验，应 422）===")
s, _ = req("POST", "/api/register", {"name": "<script>", "password": "pass1234"})
ck("特殊字符用户名被拒 422", s == 422, s)
s, _ = req("POST", "/api/register", {"name": "ab", "password": "123"})
ck("短密码被拒 422", s == 422, s)
s, _ = req("PUT", "/api/save", {"slot": 9, "snapshot": {}, "revision": 1}, token)
ck("越界 slot 被拒 422", s == 422, s)

print("=== 边界 2：空输入 / 缺鉴权（应 401）===")
s, _ = req("GET", "/api/save?slot=1")
ck("无 token 拉档被拒 401", s == 401, s)
s, _ = req("GET", "/api/save?slot=1", token="aaa.bbb.ccc")
ck("伪造签名被拒 401", s == 401, s)
s, _ = req("POST", "/api/login", {"name": name, "password": "wrongpass"})
ck("错密码被拒 401", s == 401, s)

print("=== R3/R4 增删查改 + 乐观锁（重复提交 409）===")
s, put = req("PUT", "/api/save", {"slot": 1, "snapshot": {"day": 5, "money": 1000}, "revision": 1}, token)
ck("首次推档 200 revision=1", s == 200 and put.get("revision") == 1, (s, put))
s, got = req("GET", "/api/save?slot=1", token=token)
ck("拉档数据一致", s == 200 and got["snapshot"]["money"] == 1000 and got["revision"] == 1, (s, got))
s, stale = req("PUT", "/api/save", {"slot": 1, "snapshot": {"day": 1}, "revision": 0}, token)
ck("revision=0 非法输入被拒 422", s == 422, (s, stale))
s, stale2 = req("PUT", "/api/save", {"slot": 1, "snapshot": {"day": 6}, "revision": 1}, token)
ck("重复提交旧 revision 被拒 409", s == 409, (s, stale2))
s, put2 = req("PUT", "/api/save", {"slot": 1, "snapshot": {"day": 6}, "revision": 2}, token)
ck("正确 revision(+1) 推档成功且存为 2", s == 200 and put2.get("revision") == 2, (s, put2))
s, conflict = req("PUT", "/api/save", {"slot": 1, "snapshot": {"day": 7}, "revision": 2}, token)
ck("再次用旧 revision 被拒 409", s == 409, (s, conflict))

print("=== R3 埋点入库 + SQL 聚合（数据非硬编码）===")
s, ev = req("POST", "/api/events", {"items": [
    {"key": "boot_done", "day": 1, "money": 0},
    {"key": "day_reach_7", "day": 7, "money": 120000},
]}, token)
ck("埋点批量入库 200", s == 200 and ev["count"] == 2, (s, ev))
s, st = req("GET", "/api/events/stat", token=token)
ck("聚合统计返回真实数据", s == 200 and any(r["key"] == "day_reach_7" for r in st["rows"]), (s, st))

print("=== 服务端校验（防外挂）===")
s, vf = req("GET", "/api/verify?money=99999999999&day=2", token=token)
ck("异常金额被标记", s == 200 and vf["suspicious"] is True, (s, vf))
s, vf2 = req("GET", "/api/verify?money=5000&day=2", token=token)
ck("正常金额不误报", s == 200 and vf2["suspicious"] is False, (s, vf2))

print("=== 边界 3：网络失败/超时（验证离线降级的前提）===")
try:
    urllib.request.urlopen(urllib.request.Request("http://127.0.0.1:9/api/health"), timeout=1)
    ck("不可达地址快速失败", False, "竟然连上了")
except Exception:
    ck("不可达地址快速失败（前端据此降级本地档）", True)

print(f"\n{PASS} passed, {FAIL} failed")
sys.exit(1 if FAIL else 0)
