# elpis-core 内核与服务端引擎理解总结

> 适用代码：`elpis-core/`、根目录 `index.js`、`app/`、`config/`（截至 2026-11-10）。
> 读者对象：接手本项目的服务端同学。目标不是列文件清单，而是回答两个问题：**为什么这么设计**，以及**读代码时哪里会踩坑**。
> 说明：仓库当前正在并行接入 Webpack + Vue 前端（`app/pages`、`app/webpack`、`app/public/dist`），本文只在与服务端渲染/静态托管交界处提及，不展开前端工程本身。

一句话结论：elpis-core 是一个"**目录即契约**"的 Koa 封装层——业务代码只负责按约定往 `app/` 下放文件，内核在启动时用 glob 扫描、`require`、实例化并挂到 `app` 上；它实现了可运行的骨架，但配置、扩展命名空间、兜底路由等细节仍停留在"设计意图"层面。

---

## 1. 内核想解决什么问题

### 1.1 目标

原生 Koa 里，每加一个路由、一个中间件，都要在入口手工 `require` + `app.use`。业务一多，入口文件会退化成"注册清单"，而且不同人写法不一致。elpis-core 的做法是：

- **入口极薄**：根目录 [index.js](file:///D:/aiAgentCourse/aiProject/elpis/index.js#L1-L8) 只调用 `ElpisCore.start({ name, homePage })`。
- **约定优于注册**：文件放在哪个目录，就自动获得对应能力（路由、控制器、服务、中间件、扩展、配置、校验规则）。
- **框架与业务分层**：loader 同时扫描"框架自带 app 目录"和"当前工作目录下的 app 目录"，理论上支持把内核作为 npm 包、业务仓独立部署（见 1.4）。

### 1.2 目录即契约

| 目录 / 文件 | 放什么 | 由谁扫描 | 最终挂载点 |
|---|---|---|---|
| `app/router/**.js` | 路由声明，导出 `(app, router) => {}` | [loader/router.js](file:///D:/aiAgentCourse/aiProject/elpis/elpis-core/loader/router.js#L16-L42) | 注册进 `new KoaRouter()`，再 `app.use(router.routes())` |
| `app/router.schema/**.js` | JSON Schema 校验规则 | [loader/router-schema.js](file:///D:/aiAgentCourse/aiProject/elpis/elpis-core/loader/router-schema.js#L25-L38) | `app.routerSchemas` |
| `app/controller/**.js` | 控制器类工厂 `(app) => class {}` | [loader/controller.js](file:///D:/aiAgentCourse/aiProject/elpis/elpis-core/loader/controller.js#L20-L64) | `app.controller.<名字>`（**已实例化**） |
| `app/service/**.js` | 服务类工厂 `(app) => class {}` | [loader/service.js](file:///D:/aiAgentCourse/aiProject/elpis/elpis-core/loader/service.js#L20-L54) | `app.services.<名字>`（**已实例化**） |
| `app/middleware/**.js` | 中间件工厂 `(app) => async (ctx, next) => {}` | [loader/middleware.js](file:///D:/aiAgentCourse/aiProject/elpis/elpis-core/loader/middleware.js#L20-L63) | `app.middlewares.<名字>`（未注册，等待显式 `app.use`） |
| `app/middleware.js` | 全局中间件装配文件 | 不是 loader，由 [elpis-core/index.js#L64-L69](file:///D:/aiAgentCourse/aiProject/elpis/elpis-core/index.js#L64-L69) 直接 `require` | `app.use(...)` 生效 |
| `app/extend/**.js` | 扩展工厂 `(app) => any` | [loader/extend.js](file:///D:/aiAgentCourse/aiProject/elpis/elpis-core/loader/extend.js#L19-L49) | 直接挂到 `app.<文件名>`，如 `app.logger` |
| `app/public/` | 静态资源 + Nunjucks 模板 | 无 loader，`koa-static` / `koa-nunjucks-2` 直接指定根目录 | `/static/*`、`ctx.render()` |
| `config/config.*.js` | 默认/分环境配置 | [loader/config.js](file:///D:/aiAgentCourse/aiProject/elpis/elpis-core/loader/config.js#L19-L51) | `app.config` |

命名规则统一在 loader 里：目录层级保留，`-`/`_` 转驼峰。例如：

```
app/middleware/api-sign-verify.js  ->  app.middlewares.apiSignVerify
app/controller/project.js          ->  app.controller.project
app/controller/admin/user-list.js  ->  app.controller.admin.userList
```

### 1.3 三种"名字"的对应关系

新增文件时最容易搞混的是"文件名、挂载名、路由 key"三套命名：

| 场景 | 写法 | 例子 |
|---|---|---|
| 文件 → 挂载属性 | 文件名去扩展名，`-`/`_` 转驼峰 | `api-params-verify.js` → `app.middlewares.apiParamsVerify` |
| 路由 | 以 `/` 开头，手写在路由文件里 | `/api/project/list` |
| 校验规则 key | **不带前导 `/`**，与 `ctx.path` 去掉首个斜杠后一致 | `'api/project/list'` |

第三行是当前实现里最隐蔽的约定：中间件会执行 `path.replace(/^\//, '')` 再查 schema（[api-params-verify.js#L23-L24](file:///D:/aiAgentCourse/aiProject/elpis/app/middleware/api-params-verify.js#L23-L24)）。如果 schema 里写成 `/api/project/list`，就永远匹配不上，**校验会被静默跳过**（不会报错）。

### 1.4 "双目录扫描"的设计意图与现状

`middleware`、`controller` 两个 loader 会扫描两份路径：

- 框架侧：`path.resolve(__dirname, '../../app/...')`，即内核包自带的 app 目录；
- 业务侧：`path.resolve(app.businessPath, ...)`，即 `process.cwd()/app`。

设计意图是"框架内置能力 + 业务仓覆盖"。但在本仓库，两者恰好指向**同一个物理目录**，于是同一批文件会被处理两次：控制器会被 `new` 两次、后一次覆盖前一次；中间件工厂会被调用两次。功能上暂时无害，但属于读代码时容易疑惑"为什么日志/实例看起来重复"的来源。

注意各 loader 的扫描范围并不一致：`router-schema`、`service`、`extend` 只扫业务侧，`middleware`、`controller` 扫双侧。这不是有意为之的差异化设计，更像是逐个实现时留下的不一致。

---

## 2. 启动时的完整加载顺序

入口 [elpis-core/index.js#L24-L88](file:///D:/aiAgentCourse/aiProject/elpis/elpis-core/index.js#L24-L88)：

| 步骤 | 代码位置 | 做了什么 | 为什么在这个位置 / 注意点 |
|---|---|---|---|
| 1 | L26-L28 | `new Koa()`，挂 `app.options` | `options` 就是 `start({ name, homePage })` 的入参 |
| 2 | L30-L32 | `app.baseDir = process.cwd()`，`app.businessPath = cwd/app` | **强依赖启动目录**，必须从仓库根目录启动 |
| 3 | L34-L35 | `app.env = env()`，打印环境 | [env.js](file:///D:/aiAgentCourse/aiProject/elpis/elpis-core/env.js#L1-L19) 只读 `process.env._ENV` |
| 4 | L39-L40 | 加载 middleware 到 `app.middlewares` | 此时还没 `app.use`，只是"备料" |
| 5 | L43-L44 | 加载 router.schema 到 `app.routerSchemas` | 供参数校验中间件查询 |
| 6 | L47-L48 | 加载 controller，**立即 `new` 实例** | 见下方"顺序陷阱" |
| 7 | L51-L52 | 加载 service，**立即 `new` 实例** | 同上 |
| 8 | L55-L56 | 加载 config 到 `app.config` | **晚于 6、7**，因此基类构造时拿不到 config |
| 9 | L59-L60 | 加载 extend（如 `app.logger`） | 之后注册的中间件在请求期才能用 `app.logger` |
| 10 | L64-L69 | `require(app/middleware.js)(app)` 注册全局中间件 | 此时 `app.middlewares`、`app.logger`、`app.config` 都已就绪 |
| 11 | L72-L73 | 加载路由并 `app.use(router.routes())` | 必须最后注册，否则前面的中间件顺序会乱 |
| 12 | L77-L87 | `app.listen(PORT || 8080, IP || 0.0.0.0)` | `try/catch` 只能同步错误，监听失败不会被它捕获 |

### 顺序陷阱：基类构造时 `this.config` / `this.services` 是 `undefined`

[base.js#L6-L10](file:///D:/aiAgentCourse/aiProject/elpis/app/controller/base.js#L6-L10) 与 [service/base.js#L7-L11](file:///D:/aiAgentCourse/aiProject/elpis/app/service/base.js#L7-L11) 在构造函数里做了：

```js
this.app = app;
this.config = app.config;     // config 还没加载
this.services = app.services; // service 还没加载（控制器场景）
```

由于 controller/service 在 config 之前实例化，这两个字段会被永久固化为 `undefined`。现有业务代码没有踩到，是因为 [project.js#L13](file:///D:/aiAgentCourse/aiProject/elpis/app/controller/project.js#L13) 用的是闭包里的 `app.services`，而不是 `this.services`。**新写代码请继续用 `this.app.services` / `this.app.config`（请求期读取），不要依赖构造期快照。**

更合理的顺序本应是 config → extend → controller → service → 全局中间件 → router；当前顺序属于实现遗留，修改前需评估基类字段的兼容性。

### 环境变量的两个坑

- [package.json#L6-L11](file:///D:/aiAgentCourse/aiProject/elpis/package.json#L6-L11) 用 Windows 的 `set _ENV=...&&`，脚本仅 Windows 可用；`prod` 设置的是 `production`，与 `env.isProduction()` 对应。
- 如果**不设置** `_ENV`：`app.env.get()` 返回 `'local'`，但 `isLocal()/isBeta()/isProduction()` 全为 `false`。结果是既不会加载任何环境配置，日志又会走 log4js 落盘分支（[logger.js#L11-L36](file:///D:/aiAgentCourse/aiProject/elpis/app/extend/logger.js#L11-L36)）。判断环境时务必用 `isXxx()`，不要用 `get()`。

---

## 3. 一次 HTTP 请求的完整链路

### 3.1 中间件注册顺序

全部在 [app/middleware.js](file:///D:/aiAgentCourse/aiProject/elpis/app/middleware.js#L3-L36) 中按顺序 `app.use`：

| 顺序 | 中间件 | 代码 | 职责 | 失败表现 |
|---|---|---|---|---|
| 1 | koa-static | L5-L6 | 托管 `app/public`（`/static/*`、`/dist/*` 都从这里出） | 404 继续往下走 |
| 2 | koa-nunjucks-2 | L9-L17 | 给 `ctx` 注入 `render()`，模板根 `app/public`，后缀 `.tpl` | 模板缺失抛 `template not found` |
| 3 | koa-bodyparser | L20-L24 | 解析 json/form/text 到 `ctx.request.body` | 解析失败抛异常，且**不在 errorHandler 覆盖范围** |
| 4 | errorHandler | L27 | 全局异常兜底（[error-handler.js](file:///D:/aiAgentCourse/aiProject/elpis/app/middleware/error-handler.js#L5-L34)） | 返回 HTTP 200 + `code:50000` |
| 5 | apiSignVerify | L30 | 仅 `/api`，校验 `md5(signKey_s_t)` 与 10 分钟时效（[api-sign-verify.js](file:///D:/aiAgentCourse/aiProject/elpis/app/middleware/api-sign-verify.js#L5-L30)） | HTTP 200 + `code:445` |
| 6 | apiParamsVerify | L33 | 仅 `/api`，按 `app.routerSchemas` 做 headers/body/query/params 校验（[api-params-verify.js](file:///D:/aiAgentCourse/aiProject/elpis/app/middleware/api-params-verify.js#L7-L71)） | HTTP 200 + `code:442` |
| 7 | koa-router routes | [router.js#L39](file:///D:/aiAgentCourse/aiProject/elpis/elpis-core/loader/router.js#L39) | 命中业务路由 | 未命中交给兜底路由 |
| 8 | allowedMethods | [router.js#L40](file:///D:/aiAgentCourse/aiProject/elpis/elpis-core/loader/router.js#L40) | 方法不允许时 405/OPTIONS | — |

关键点：

- **HTTP 状态码几乎永远是 200**，业务成败靠 body 里的 `success` + `code`（442 参数错、445 签名错、50000 系统异常）。这是有意的前后端契约，不要按 REST 语义去"修正"成 400/401。
- `errorHandler` 注册在 bodyparser **之后**，所以它只能兜住签名、校验、路由、控制器里的异常；静态资源/模板引擎/body 解析阶段抛的错不在它的洋葱圈内。
- 参数校验的 schema 查找是"**有则校验、无则放行**"（[api-params-verify.js#L25-L27](file:///D:/aiAgentCourse/aiProject/elpis/app/middleware/api-params-verify.js#L25-L27)），所以漏写 schema 不会报错，只会悄悄失去保护。

### 3.2 时序图（以一次 `GET /api/project/list?proj_key=test` 为例）

```
请求进入
  |
  +-- koa-static        不是静态文件，next()
  +-- nunjucks          注入 ctx.render，next()
  +-- bodyparser        解析 body（GET 为空对象），next()
  +-- errorHandler      try {                       <-- 从这里开始异常可被兜底
        +-- apiSignVerify
        |     path 含 /api -> 取 s_sign / s_t
        |     md5(signKey_s_t) 不等或超 10 分钟 -> 200 {code:445}，结束
        +-- apiParamsVerify
        |     path 含 /api -> 查 app.routerSchemas['api/project/list'].get
        |     校验 query 必填 proj_key
        |     不通过 -> 200 {code:442}，结束
        +-- router.routes()
        |     命中 GET /api/project/list
        |     projectController.getList(ctx)
        |       -> app.services.project.getList()
        |       -> this.success(ctx, list)  -> 200 {success:true,data,metaData}
        +-- allowedMethods
      } catch -> 200 {success:false,code:50000}
  |
响应返回
```

### 3.3 路由与兜底

路由文件按 glob 结果顺序执行（[router.js#L24-L27](file:///D:/aiAgentCourse/aiProject/elpis/elpis-core/loader/router.js#L24-L27)），每个文件导出 `(app, router) => {}`，从 `app.controller` 取已实例化的控制器并 `bind`：

```js
// app/router/project.js
const { project: projectController } = app.controller;
router.get('/api/project/list', projectController.getList.bind(projectController));
```

**必须 `bind`**：控制器方法内部用 `this.success(...)`，脱离实例会丢 `this`。

兜底路由在 [router.js#L33-L36](file:///D:/aiAgentCourse/aiProject/elpis/elpis-core/loader/router.js#L33-L36)：

```js
router.get('*', async (ctx, next) => {
    ctx.status = 302;
    ctx.redirect = (`${app?.options?.homePage ?? '/'}`);  // 注意：这里是赋值，不是调用
})
```

它想表达"任何未命中路由都回首页"，但 `ctx.redirect(...)` 写成了 `ctx.redirect = ...`，实际效果是**返回 302 但没有 Location 头**，浏览器会报"无效重定向"。实测 `GET /` 即为此现象。这是当前**尚未修复**的已知缺陷（见 6.2）。

另外，由于签名与参数校验在路由之前，**未注册的 `/api/*` 路径也要先过签名**，最后却返回 302 而不是 404 JSON——调试新接口时容易误判为"路由没生效"。

---

## 4. 各角色怎么协作

### 4.1 controller

- 形态：`(app) => class XxxController extends BaseController {}`，loader 会 `new` 后挂到 `app.controller.xxx`。
- 基类 [base.js](file:///D:/aiAgentCourse/aiProject/elpis/app/controller/base.js#L1-L45) 提供 `success(ctx, data, metaData)` / `fail(ctx, message, code)`，统一响应结构。
- 控制器**不直接写 `ctx.body`**，也不做参数校验（校验在中间件层），只做"取参 → 调 service → 统一返回"。
- `fail()` 目前没有设置 `ctx.status`（[base.js#L34-L41](file:///D:/aiAgentCourse/aiProject/elpis/app/controller/base.js#L34-L41)），与"HTTP 恒 200"的契约一致。

### 4.2 service

- 形态同样是类工厂，挂到 `app.services.xxx`。
- 基类 [service/base.js](file:///D:/aiAgentCourse/aiProject/elpis/app/service/base.js#L1-L13) 只预置了 `this.curl = superagent`，用于外部 HTTP 调用；**没有** DB/事务/模型封装。
- 当前样例 [service/project.js#L4-L19](file:///D:/aiAgentCourse/aiProject/elpis/app/service/project.js#L4-L19) 返回写死的 3 条 mock，未接数据库。

### 4.3 middleware

- 形态：`(app) => async (ctx, next) => {}`，loader 调用工厂后挂在 `app.middlewares.xxx`。
- **只加载不注册**，是否生效取决于是否在 `app/middleware.js` 里 `app.use`，以及 `app.use` 的位置（顺序即优先级）。
- 现有三个：`error-handler`、`api-sign-verify`、`api-params-verify`。

### 4.4 extend

- 形态：`(app) => any`，返回值直接挂到 `app.<文件名>`（[extend.js#L37-L44](file:///D:/aiAgentCourse/aiProject/elpis/elpis-core/loader/extend.js#L37-L44)）。
- 现在唯一实例是 `app.logger`，local 用 `console`，其他环境用 log4js 按天切分到 `logs/application.log`。
- 设计上还准备了 `app.extends` 命名空间，但 loader 末尾只是 `app.extends = {}`（[extend.js#L48](file:///D:/aiAgentCourse/aiProject/elpis/elpis-core/loader/extend.js#L48)），从未写入——见 6.2。

### 4.5 config

- 合并顺序：框架 `config/config.default.js` → 业务 `config/config.default.js` → 当前环境 `config.local|beta|prod.js`，后者覆盖前者（[config.js#L19-L50](file:///D:/aiAgentCourse/aiProject/elpis/elpis-core/loader/config.js#L19-L50)）。
- 本仓库"框架配置目录"和"业务配置目录"是同一个 `config/`，等于同一份文件被合并两次。
- 四个配置文件目前全是空对象（如 [config.default.js](file:///D:/aiAgentCourse/aiProject/elpis/config/config.default.js#L1-L3)），所以 `app.config` 实际是 `{}`。签字密钥、端口、日志路径都还是代码里硬编码或默认值。

### 4.6 router.schema

- 纯数据，key 是**去掉前导斜杠的路径**，二级 key 是小写 HTTP 方法，值分别对应 `headers/body/query/params` 的 JSON Schema（[router.schema/project.js](file:///D:/aiAgentCourse/aiProject/elpis/app/router.schema/project.js#L1-L15)）。
- 校验统一用 `ajv`，只认 `draft-07`；校验器是惰性编译（每次请求 `ajv.compile`），小项目够用，量大时应缓存编译结果。

### 4.7 新增一个接口要动哪些文件

以新增 `GET /api/project/detail?proj_key=xxx` 为例，**只动业务目录，不动 elpis-core**：

1）校验规则 [app/router.schema/project.js](file:///D:/aiAgentCourse/aiProject/elpis/app/router.schema/project.js#L1-L15)（key 不带 `/`）：

```js
module.exports = {
    'api/project/detail': {
        get: {
            query: {
                type: 'object',
                properties: { proj_key: { type: 'string' } },
                required: ['proj_key']
            }
        }
    }
}
```

2）服务 [app/service/project.js](file:///D:/aiAgentCourse/aiProject/elpis/app/service/project.js#L1-L21)：

```js
async getDetail(projKey) {
    return { projKey, name: 'project1', desc: 'project1 desc' };
}
```

3）控制器 [app/controller/project.js](file:///D:/aiAgentCourse/aiProject/elpis/app/controller/project.js#L1-L17)：

```js
async detail(ctx) {
    const { proj_key: projKey } = ctx.request.query;
    const { project: projectService } = app.services; // 用闭包 app，不要用 this.services
    const detail = await projectService.getDetail(projKey);
    this.success(ctx, detail);
}
```

4）路由 [app/router/project.js](file:///D:/aiAgentCourse/aiProject/elpis/app/router/project.js#L1-L5)：

```js
router.get('/api/project/detail', projectController.detail.bind(projectController));
```

不需要改 `app/middleware.js`（签名/校验是全局的），也不需要重启任何注册代码——重启进程即生效。

如果是**新增中间件**：新建 `app/middleware/xxx.js` → 在 `app/middleware.js` 里选择位置 `app.use(app.middlewares.xxx)`。位置决定它在洋葱圈的哪一层，尤其注意要放在 `errorHandler` 下游才能被兜底。
如果是**新增扩展**：新建 `app/extend/xxx.js`，返回值即 `app.xxx`；文件名不要与 Koa app 既有属性（`env`、`use`、`context` 等）重名，否则 loader 只打印一行错误并跳过该文件。
如果是**新增配置**：写 `config/config.default.js` 和对应环境文件，请求期通过 `this.app.config` 读取。

---

## 5. 与 Koa 原生写法相比的取舍

### 5.1 省了什么

- 不用维护入口注册清单：新增路由/控制器/中间件只加文件。
- 统一了响应结构、启动流程、环境配置合并、日志出口。
- 路由参数校验从"每个接口手写 if"变成 JSON Schema 声明。
- 业务代码写起来接近"填表格"，新人上手成本低；框架与业务目录分离，具备抽成独立包的形态。

### 5.2 牺牲了什么

- **隐式魔法**：文件何时被 `require`、挂到什么名字，全靠命名推导；出问题时没有显式注册点可查。
- **启动期全量加载**：所有控制器/服务在启动时 `new`，任一文件导出不符合约定（空文件、导出对象）都会让进程起不来，且错误信息只指向 `new` 那一行。
- **顺序敏感**：loader 顺序、`app.use` 顺序、config 与实例化的先后，都会产生看不见的影响（基类字段为空就是例子）。
- **强命名约束**：`-`/`_` 转驼峰、schema key 不能带 `/`、控制器方法必须 `bind`，这些规则没有类型系统和文档强制，只能靠约定。
- **可调试性下降**：全局中间件加载用 `try/catch` 吞掉所有异常（[index.js#L64-L69](file:///D:/aiAgentCourse/aiProject/elpis/elpis-core/index.js#L64-L69)），真实错误会被伪装成"没有全局中间件文件"。
- **没有类型与依赖注入**：controller/service 之间靠 `app.services` 字符串取用，重构时无法静态发现引用。

### 5.3 适合与不适合

适合：中小型管理后台/BFF、路由与页面数量可控、团队愿意遵守目录约定、需要快速铺量的项目。
不适合：需要复杂依赖注入、严格分层校验、多团队并行且频繁改动内核启动顺序的大型系统——那时显式注册（或 NestJS 这类 DI 框架）更好维护。

---

## 6. 设计意图 vs 当前实现

### 6.1 已修复（2026-11-10）

| 问题 | 位置 | 处理 |
|---|---|---|
| 参数校验条件括号写错，`/api` 请求全部被跳过 | [api-params-verify.js#L12](file:///D:/aiAgentCourse/aiProject/elpis/app/middleware/api-params-verify.js#L12) | `indexOf('/api' < 0)` → `indexOf('/api') < 0` |
| loader 扫描 `router-schema`，实际目录是 `router.schema`，schema 恒为 `{}` | [router-schema.js#L26-L27](file:///D:/aiAgentCourse/aiProject/elpis/elpis-core/loader/router-schema.js#L26-L27) | 改为 `router.schema` |
| 中间件读 `app.routerSchema`，loader 写 `app.routerSchemas` | [api-params-verify.js#L24](file:///D:/aiAgentCourse/aiProject/elpis/app/middleware/api-params-verify.js#L24) | 统一为 `app.routerSchemas` |
| Koa 无 `ctx.methods`，取到 `undefined` 会抛错 | [api-params-verify.js#L16-L21](file:///D:/aiAgentCourse/aiProject/elpis/app/middleware/api-params-verify.js#L16-L21) | 改用 `ctx.method` |
| 项目装的是 ajv 6，不识别 draft-2020-12 | [api-params-verify.js#L9](file:///D:/aiAgentCourse/aiProject/elpis/app/middleware/api-params-verify.js#L9) | 规范改为 draft-07 |
| schema key 无前导 `/`，与 `ctx.path` 对不上 | [api-params-verify.js#L23-L24](file:///D:/aiAgentCourse/aiProject/elpis/app/middleware/api-params-verify.js#L23-L24) | 查找前 `replace(/^\//, '')` 归一化 |
| 页面标题取 `app.option?.name`，应为 `app.options` | [view.js#L9](file:///D:/aiAgentCourse/aiProject/elpis/app/controller/view.js#L9) | 修正为 `app.options?.name` |
| 模板隐藏域 `id="option"`，脚本却取 `options` | 现模板 [app/view/entry.tpl#L13-L18](file:///D:/aiAgentCourse/aiProject/elpis/app/view/entry.tpl#L13-L18) | 脚本改为取 `option` |

修复后实测：合法签名 + 缺 `proj_key` 返回 `{success:false, code:442}`；带齐参数返回 200 列表；无签名仍为 445；`/view/page1` 标题正常渲染为 `Elpis`。

### 6.2 尚未修复 / 设计与实现的差距

| 差距 | 证据 | 影响 |
|---|---|---|
| 兜底路由把 `ctx.redirect` 当赋值用，302 无 Location | [router.js#L33-L36](file:///D:/aiAgentCourse/aiProject/elpis/elpis-core/loader/router.js#L33-L36) | 访问 `/` 或未知路径出现"无效重定向" |
| config 在 controller/service 之后加载，基类 `this.config` / `this.services` 构造期恒为 `undefined` | [index.js#L47-L56](file:///D:/aiAgentCourse/aiProject/elpis/elpis-core/index.js#L47-L56)、[base.js#L6-L10](file:///D:/aiAgentCourse/aiProject/elpis/app/controller/base.js#L6-L10) | 新代码若依赖 `this.config` 会静默拿到空值 |
| 配置层是空壳，四个环境文件均为 `{}` | [config.default.js](file:///D:/aiAgentCourse/aiProject/elpis/config/config.default.js#L1-L3) 等 | 端口、签名密钥等仍硬编码；多环境能力未真正使用 |
| `app.extends` 命名空间未生效，扩展直接挂 `app` 顶层 | [extend.js#L44-L48](file:///D:/aiAgentCourse/aiProject/elpis/elpis-core/loader/extend.js#L44-L48) | 命名冲突风险；`app.extends` 永远是空对象 |
| 内核不提供任何内置中间件；middleware/controller 双目录扫描在本仓库重复处理同一文件 | [loader/middleware.js#L24-L35](file:///D:/aiAgentCourse/aiProject/elpis/elpis-core/loader/middleware.js#L24-L35)、[loader/controller.js#L24-L35](file:///D:/aiAgentCourse/aiProject/elpis/elpis-core/loader/controller.js#L24-L35) | 控制器实例化两次、工厂调用两次；与"框架自带能力"的设计意图不符 |
| loader 不校验导出类型，空文件/导出对象会在 `new` 或调用时崩溃 | [controller.js#L53-L54](file:///D:/aiAgentCourse/aiProject/elpis/elpis-core/loader/controller.js#L53-L54)、[service.js#L42-L43](file:///D:/aiAgentCourse/aiProject/elpis/elpis-core/loader/service.js#L42-L43) | 启动失败信息不直观（历史问题：空文件导致的 `require(...) is not a function`） |
| 全局中间件 `try/catch` 吞掉所有异常 | [index.js#L64-L69](file:///D:/aiAgentCourse/aiProject/elpis/elpis-core/index.js#L64-L69) | 真实错误被伪装成"缺少 middleware.js" |
| 异常响应字段拼写错误 `succes` | [error-handler.js#L25-L29](file:///D:/aiAgentCourse/aiProject/elpis/app/middleware/error-handler.js#L25-L29) | 50000 响应与其他接口结构不一致 |
| 签名密钥硬编码，无 nonce/重放保护，仅靠 10 分钟时间窗 | [api-sign-verify.js#L13-L27](file:///D:/aiAgentCourse/aiProject/elpis/app/middleware/api-sign-verify.js#L13-L27) | 密钥泄露无法轮换；同一请求可窗口内重放 |
| 签名/参数判断用"路径包含 `/api`"，而非前缀匹配 | [api-sign-verify.js#L8-L10](file:///D:/aiAgentCourse/aiProject/elpis/app/middleware/api-sign-verify.js#L8-L10) | 形如 `/view/api-doc` 的页面请求也会被要求签名 |
| 模板路径由 `ctx.params.page` 直接拼接 | [view.js#L8](file:///D:/aiAgentCourse/aiProject/elpis/app/controller/view.js#L8) | 无页面白名单，仅依赖路由参数不含斜杠 |
| `koa-static` 直接托管整个 `app/public`，包含 `dist/*.tpl` | [middleware.js#L5-L6](file:///D:/aiAgentCourse/aiProject/elpis/app/middleware.js#L5-L6) | 模板文件可被直接下载，静态目录与模板目录未隔离 |
| 依赖里声明了 knex/mysql/jsonwebtoken/node-schedule 等，但代码零引用 | [package.json#L18-L50](file:///D:/aiAgentCourse/aiProject/elpis/package.json#L18-L50) | 数据库、鉴权、定时任务均未实现，属预留 |
| 无测试脚本与测试目录（依赖里有 mocha/supertest） | [package.json#L6-L11](file:///D:/aiAgentCourse/aiProject/elpis/package.json#L6-L11) | 回归只能靠手工/临时脚本 |

### 6.3 属于"有意预留"而非缺陷的部分

- `app/service` 只有 mock 数据、没有 ORM：内核先打通链路，数据层留给业务仓。
- `config.*.js` 为空：框架不预设业务配置，避免污染。
- `router.schema` 先于业务存在：校验框架已就绪，规则由业务补。
- 前端 `app/pages` + `app/webpack` 正在接入，属于另一条演进线，不在内核职责内。

---

## 7. 读代码速查：最容易踩的坑

1. **schema key 不带前导 `/`**，否则校验静默失效。
2. **schema 漏写 = 不校验**，不会报"未配置规则"。
3. **控制器方法注册必须 `bind`**，否则 `this.success` 报错。
4. **不要在控制器/服务构造函数里读 `this.config` / `this.services`**，当前加载顺序下是 `undefined`。
5. **新增中间件文件不会自动生效**，必须在 `app/middleware.js` 里 `app.use`，且注意位置（errorHandler 之前注册的中间件抛错不会被兜底）。
6. **业务错误码不是 HTTP 状态码**：442/445/50000 都伴随 HTTP 200。
7. **环境判断用 `isLocal()/isBeta()/isProduction()`**，不要用 `get()`；不设 `_ENV` 时二者语义不一致。
8. **必须从仓库根目录启动**：所有路径基于 `process.cwd()`。
9. **未注册的 `/api/*` 也要过签名**，且最终走 302 兜底而不是 404。
10. **`app.router.schema` 与 `app.routerSchemas` 是两回事**：前者是目录，后者是内存中的规则表。

---

## 8. 一页速记

- 内核 = 约定目录 + glob 扫描 + `require`/`new` + 挂 `app`。
- 启动 = 备料（middleware/schema/controller/service/config/extend）→ 装配全局中间件 → 挂路由 → listen。
- 请求 = static → nunjucks → bodyparser → errorHandler → 签名 → 参数校验 → router → 控制器 → service → 统一响应。
- 新增接口 = `router.schema` 加规则 + `controller` 加方法 + `router` 加一行 `bind`，必要时加 `service`；内核不用动。
- 当前最大落差 = 配置空壳、`app.extends` 未生效、兜底重定向缺陷、加载顺序导致基类字段为空、内核无内置中间件。
