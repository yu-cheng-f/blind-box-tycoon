# 箱中有宝 · 云存档后端

FastAPI + SQLite 的最小后端，对应课程 R2/R3/R5 与答辩 Q7–Q17、Q24–Q27。

## 启动方式（二选一）

**方式 A · 本地 Python（答辩最稳，无 Docker 也能跑）**

```bash
cd backend
pip install -r requirements.txt
uvicorn server:app --host 0.0.0.0 --port 8000
```

**方式 B · Docker**

```bash
cd backend
docker compose up --build -d
```

启动后打开 <http://127.0.0.1:8000/docs> 看交互式接口文档（Swagger 自动生成，答辩演示很好用）。

## 接口一览

| 方法 | 路径 | 说明 | 鉴权 |
|---|---|---|---|
| GET | `/api/health` | 健康检查 | 否 |
| POST | `/api/register` | 注册，返回 token | 否 |
| POST | `/api/login` | 登录，返回 token | 否 |
| GET | `/api/save?slot=1` | 拉云端存档 | Bearer |
| PUT | `/api/save` | 推存档（revision 乐观锁，冲突 409） | Bearer |
| POST | `/api/events` | 批量埋点入库（≤50 条） | Bearer |
| GET | `/api/events/stat` | 埋点 SQL 聚合统计 | Bearer |
| GET | `/api/verify?money=&day=` | 服务端金额异常校验 | Bearer |

## 数据库

`data/bbt.db`（SQLite，三张表），`docker-compose.yml` 把它挂到宿主机 `./data`，容器重建数据不丢。

- `users`：账号，密码存 **bcrypt 加盐哈希**，绝不存明文/MD5（Q15）
- `saves`：`user_id` 外键 + `slot`，一对多（Q16）；`revision` 乐观锁防旧档盖新档
- `events`：埋点明细，支持 SQL 聚合出留存漏斗（R3 数据科学加分点）

## 设计取舍（答辩可讲）

1. **为什么 token 自己实现不用 PyJWT**：JWT 就是 header.payload.signature 三段，自己写 30 行能把签名/有效期讲透，少一个依赖；生产应换成熟库。
2. **为什么密码用 bcrypt 不用 MD5**：bcrypt 加盐且故意慢，MD5 快且能被彩虹表撞库（Q15 标准答案）。
3. **为什么 revision 乐观锁**：多端同时改档，服务端比较版本号，落后就 409 让前端拉取重试，而不是静默覆盖。
4. **为什么 4xx/5xx 要分开**：4xx 是客户端错（参数/鉴权/没找到），提示用户改；5xx 是服务端错，提示重试（Q10）。
5. **密钥去哪了**：`BBT_SECRET` 从环境变量读，代码里那串是 `dev-only` 默认值，仓库里没有任何真实密钥（V3 红线）。

## 前端如何配

小游戏/网页版设置页填服务器地址，默认 `http://127.0.0.1:8000`。**模拟器用本地地址即可**；真机调试需 HTTPS + 合法域名，答辩不依赖真机。
