# -*- coding: utf-8 -*-
"""
箱中有宝 · 云存档后端（课程演示用）
FastAPI + SQLite，本地起服务即可，不依赖任何外部账号。

对应课程要求：
  R2 前端真调用自建接口 / R3 数据来自存储 / R5 现场可启动
  答辩题库 Q7-Q17（接口语义、CRUD、JWT、bcrypt、一对多、401）
  Q25 监听 0.0.0.0 / Q27 数据卷持久化

启动：uvicorn server:app --host 0.0.0.0 --port 8000
文档：http://127.0.0.1:8000/docs
"""
import os
import json
import time
import base64
import hashlib
import hmac
import sqlite3
from datetime import datetime, timezone
from contextlib import contextmanager

import bcrypt
from fastapi import FastAPI, HTTPException, Depends, Header, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, validator

# ---------------------------------------------------------------- 配置
# 密钥只从环境变量读，绝不写进代码/仓库（红线 V3：仓库历史出现真实 key 直接 0 分）
SECRET = os.environ.get("BBT_SECRET", "dev-only-secret-change-me")
DB_PATH = os.environ.get("BBT_DB", os.path.join(os.path.dirname(__file__), "data", "bbt.db"))
TOKEN_TTL = 7 * 24 * 3600          # 7 天
os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)

app = FastAPI(title="箱中有宝云存档 API", version="1.0")
# 模拟器/浏览器本地调试跨域；生产应收紧为具体域名（答辩考点）
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------------------------------------------- 数据库
@contextmanager
def db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    try:
        yield conn
        conn.commit()
    finally:
        conn.close()


def init_db():
    """建表：users(一) → saves/events(多)，外键体现一对多（答辩 Q16）"""
    with db() as c:
        c.executescript("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT UNIQUE NOT NULL,
            pass_hash TEXT NOT NULL,
            created_at TEXT DEFAULT (datetime('now'))
        );
        CREATE TABLE IF NOT EXISTS saves (
            user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            slot INTEGER NOT NULL CHECK(slot BETWEEN 1 AND 3),
            snapshot TEXT NOT NULL,
            revision INTEGER NOT NULL DEFAULT 1,
            updated_at TEXT DEFAULT (datetime('now')),
            PRIMARY KEY (user_id, slot)
        );
        CREATE TABLE IF NOT EXISTS events (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
            key TEXT NOT NULL,
            day INTEGER,
            money INTEGER,
            created_at TEXT DEFAULT (datetime('now'))
        );
        CREATE INDEX IF NOT EXISTS idx_events_key ON events(key);
        CREATE INDEX IF NOT EXISTS idx_events_user_day ON events(user_id, created_at);
        -- 微信快捷登录：openid → 本站用户，一次绑定长期复用（不需账号密码）
        CREATE TABLE IF NOT EXISTS wx_users (
            openid TEXT PRIMARY KEY,
            user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            created_at TEXT DEFAULT (datetime('now'))
        );
        """)


init_db()

# ---------------------------------------------------------------- JWT（自己实现三段式）
def b64u(raw: bytes) -> str:
    return base64.urlsafe_b64encode(raw).rstrip(b"=").decode("ascii")


def b64u_dec(s: str) -> bytes:
    return base64.urlsafe_b64decode(s + "=" * (-len(s) % 4))


def make_token(user_id: int) -> str:
    """header.payload.signature 三段（答辩 Q13：头部/载荷/签名）"""
    header = {"alg": "HS256", "typ": "JWT"}
    payload = {"uid": user_id, "iat": int(time.time()), "exp": int(time.time()) + TOKEN_TTL}
    h = b64u(json.dumps(header, separators=(",", ":")).encode())
    p = b64u(json.dumps(payload, separators=(",", ":")).encode())
    sig = b64u(hmac.new(SECRET.encode(), f"{h}.{p}".encode(), hashlib.sha256).digest())
    return f"{h}.{p}.{sig}"


def verify_token(authorization: str = Header(default="")) -> int:
    """校验签名 + 有效期；失败抛 401（答辩 Q17：前端捕获 401 清 token）"""
    if not authorization.startswith("Bearer "):
        raise HTTPException(401, "缺少 Bearer token")
    token = authorization[7:]
    parts = token.split(".")
    if len(parts) != 3:
        raise HTTPException(401, "token 格式错误")
    h, p, sig = parts
    expect = b64u(hmac.new(SECRET.encode(), f"{h}.{p}".encode(), hashlib.sha256).digest())
    if not hmac.compare_digest(sig, expect):
        raise HTTPException(401, "签名不符")
    try:
        payload = json.loads(b64u_dec(p))
    except Exception:
        raise HTTPException(401, "载荷损坏")
    if payload.get("exp", 0) < time.time():
        raise HTTPException(401, "token 已过期")
    return int(payload["uid"])

# ---------------------------------------------------------------- Pydantic 校验（答辩 Q11）
def pw_bytes_ok(v: str) -> str:
    """bcrypt 只吃前 72 字节，超出会抛 ValueError 导致 500。
    注册与登录入口统一按【字节】而非字符校验（中文 1 字 3 字节），
    在进 bcrypt 前用 422 挡掉，避免服务端崩。"""
    if len(v.encode("utf-8")) > 72:
        raise ValueError("密码超过 72 字节上限")
    return v


class RegIn(BaseModel):
    name: str = Field(..., min_length=2, max_length=20)
    password: str = Field(..., min_length=6, max_length=64)

    @validator("name")
    def name_ok(cls, v):
        if not v.strip() or any(ch in v for ch in "<>/\\\"'"):
            raise ValueError("用户名含非法字符")
        return v.strip()

    @validator("password")
    def pw_bytes(cls, v):
        return pw_bytes_ok(v)


class LoginIn(BaseModel):
    name: str
    password: str

    @validator("password")
    def pw_bytes(cls, v):
        return pw_bytes_ok(v)


class SaveIn(BaseModel):
    slot: int = Field(..., ge=1, le=3)
    snapshot: dict
    revision: int = Field(..., ge=1)


class EventIn(BaseModel):
    key: str = Field(..., max_length=64)
    day: int = Field(0, ge=0)
    money: int = Field(0, ge=0)


class EventsIn(BaseModel):
    items: list[EventIn] = Field(..., max_items=50)

# ---------------------------------------------------------------- 路由
@app.get("/")
def root():
    return {"name": "箱中有宝云存档 API", "docs": "/docs", "health": "/api/health"}


@app.get("/api/health")
def health():
    return {"ok": True, "time": datetime.now(timezone.utc).isoformat()}


@app.post("/api/register")
def register(body: RegIn):
    hashed = bcrypt.hashpw(body.password.encode(), bcrypt.gensalt()).decode()
    try:
        with db() as c:
            cur = c.execute("INSERT INTO users(name, pass_hash) VALUES(?,?)", (body.name, hashed))
            uid = cur.lastrowid
    except sqlite3.IntegrityError:
        raise HTTPException(409, "用户名已存在")
    return {"ok": True, "uid": uid, "token": make_token(uid)}


@app.post("/api/login")
def login(body: LoginIn):
    with db() as c:
        row = c.execute("SELECT id, pass_hash FROM users WHERE name=?", (body.name,)).fetchone()
    # 用户不存在与密码错返回同一提示，避免账号枚举
    if not row or not bcrypt.checkpw(body.password.encode(), row["pass_hash"].encode()):
        raise HTTPException(401, "用户名或密码错误")
    return {"ok": True, "token": make_token(row["id"])}


# ---------------------------------------------------------------- 微信快捷登录
WX_APPID = os.environ.get("WX_APPID", "")
WX_SECRET = os.environ.get("WX_SECRET", "")


class WxIn(BaseModel):
    code: str = Field(..., min_length=4, max_length=128)


@app.post("/api/wx/login")
def wx_login(body: WxIn):
    """wx.login 的 code → openid → 本站 token。
    没配 WX_APPID / WX_SECRET 时返回 501，前端据此降级游客，不阻断开局。"""
    if not WX_APPID or not WX_SECRET:
        raise HTTPException(501, "未配置 WX_APPID / WX_SECRET，微信登录未启用")
    import urllib.parse
    import urllib.request
    qs = urllib.parse.urlencode({
        "appid": WX_APPID,
        "secret": WX_SECRET,
        "js_code": body.code,
        "grant_type": "authorization_code",
    })
    try:
        with urllib.request.urlopen("https://api.weixin.qq.com/sns/jscode2session?" + qs, timeout=6) as r:
            data = json.loads(r.read().decode("utf-8"))
    except Exception:
        raise HTTPException(502, "微信服务暂不可用")
    openid = (data or {}).get("openid")
    if not openid:
        raise HTTPException(401, "微信登录失败，请重试")   # 不泄露 errcode，避免被探测
    with db() as c:
        row = c.execute("SELECT user_id FROM wx_users WHERE openid=?", (openid,)).fetchone()
        if row:
            uid = row["user_id"]
        else:
            cur = c.execute("INSERT INTO users(name, pass_hash) VALUES(?,?)", ("wx_" + openid, "!"))
            uid = cur.lastrowid
            c.execute("INSERT INTO wx_users(openid, user_id) VALUES(?,?)", (openid, uid))
    return {"ok": True, "uid": uid, "token": make_token(uid)}


@app.get("/api/save")
def get_save(slot: int = 1, uid: int = Depends(verify_token)):
    with db() as c:
        row = c.execute(
            "SELECT snapshot, revision, updated_at FROM saves WHERE user_id=? AND slot=?",
            (uid, slot),
        ).fetchone()
    if not row:
        raise HTTPException(404, "该槽位暂无云端存档")
    return {
        "ok": True,
        "slot": slot,
        "snapshot": json.loads(row["snapshot"]),
        "revision": row["revision"],
        "updated_at": row["updated_at"],
    }


@app.put("/api/save")
def put_save(body: SaveIn, uid: int = Depends(verify_token)):
    """乐观锁：revision 落后于服务端 → 409 冲突（防多端旧档盖新档）"""
    snap = json.dumps(body.snapshot, ensure_ascii=False)
    with db() as c:
        row = c.execute(
            "SELECT revision FROM saves WHERE user_id=? AND slot=?", (uid, body.slot)
        ).fetchone()
        # 乐观锁协议：客户端推档带「它基于的版本 +1」。
        # 首次推 revision=1 建档；之后必须带 云端revision+1 才能更新（防连点重复提交）。
        expect = (row["revision"] + 1) if row else 1
        if body.revision != expect:
            raise HTTPException(
                409,
                f"存档冲突：期望 revision={expect}，收到 {body.revision}（多端旧档或重复提交）",
                headers={"X-Cloud-Revision": str(row["revision"]) if row else "0"},
            )
        new_rev = expect
        c.execute(
            """INSERT INTO saves(user_id,slot,snapshot,revision,updated_at)
               VALUES(?,?,?,?,datetime('now'))
               ON CONFLICT(user_id,slot) DO UPDATE SET
                 snapshot=excluded.snapshot, revision=excluded.revision,
                 updated_at=datetime('now')""",
            (uid, body.slot, snap, new_rev),
        )
    return {"ok": True, "slot": body.slot, "revision": new_rev}


@app.post("/api/events")
def post_events(body: EventsIn, uid: int = Depends(verify_token)):
    with db() as c:
        c.executemany(
            "INSERT INTO events(user_id,key,day,money) VALUES(?,?,?,?)",
            [(uid, e.key, e.day, e.money) for e in body.items],
        )
    return {"ok": True, "count": len(body.items)}


@app.get("/api/events/stat")
def events_stat(key: str = "", uid: int = Depends(verify_token)):
    """埋点统计：数据来自 SQL 聚合，非硬编码（R3 + 数据科学加分点）"""
    with db() as c:
        if key:
            rows = c.execute(
                "SELECT key, COUNT(*) AS n, AVG(day) AS avg_day FROM events WHERE key=? GROUP BY key",
                (key,),
            ).fetchall()
        else:
            rows = c.execute(
                "SELECT key, COUNT(*) AS n, AVG(day) AS avg_day FROM events GROUP BY key ORDER BY n DESC LIMIT 20"
            ).fetchall()
    return {"ok": True, "rows": [dict(r) for r in rows]}


@app.get("/api/verify")
def verify(money: int = 0, day: int = 0, uid: int = Depends(verify_token)):
    """服务端金额校验：单日现金异常增长标记（防外挂，客户端永远不可信）"""
    suspicious = money > 10_000_000_000 or (day > 0 and money / day > 500_000_000)
    return {"ok": True, "suspicious": suspicious, "flag": "ABNORMAL_WEALTH" if suspicious else None}
