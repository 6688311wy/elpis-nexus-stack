const Koa = require('koa');
const path = require('path');
const { sep } = path; //兼容不同操作系统上斜杠，相当于/

const env = require('./env'); //配置环境变量

const middlewareLoader = require('./loader/middleware'); //加载中间件
const routerSchemaLoader = require('./loader/router-schema'); //加载路由模式
const routerLoader = require('./loader/router'); //注册路由
const controllerLoader = require('./loader/controller'); //加载控制器
const serviceLoader = require('./loader/service'); //加载服务
const configLoader = require('./loader/config'); //加载配置
const extendLoader = require('./loader/extend'); //加载扩展
const console = require('console');

module.exports =  {
/**
 * 启动项目
 * @param { object } options 应用配置
 * @param { string } options.name 应用名称
 * @param { string } options.homePage 应用首页
 */

     start(options = {}) {
        
        const app = new Koa(); // Koa app实例

        app.options = options; //应用配置

        app.baseDir = process.cwd(); //基础目录

        app.businessPath = path.resolve(app.baseDir, `.${sep}app`); //业务目录

        app.env = env(); //环境变量
        console.log(`-- [start] env: ${app.env.get()} --`);


        // 加载中间件
        middlewareLoader(app);
        console.log(`-- [start] middleware done --`);

        // 加载路由。定义好路由规则
        routerSchemaLoader(app);
        console.log(`-- [start] routerSchema done --`);

        // 加载服务（controller 依赖 service，需先加载）
        serviceLoader(app);
        console.log(`-- [start] service done --`);

        // 加载控制器
        controllerLoader(app);
        console.log(`-- [start] controller done --`);

        // 加载配置
        configLoader(app);
        console.log(`-- [start] config done --`);

        // 加载扩展
        extendLoader(app);
        console.log(`-- [start] extend done --`);

        // 注册 elpis 全局中间件
        const elpisMiddlewarePath = path.resolve(__dirname, `..${sep}app${sep}middleware.js`);
        const elpisMiddleware = require(elpisMiddlewarePath);
        elpisMiddleware(app);
        console.log(`-- [start] load global elpis middleware done --`);

        // 注册业务全局中间件
        try {
            require(`${app.businessPath}${sep}middleware.js`)(app);   // app.use(require('./loader/middleware.js'));
            console.log(`-- [start] load global business middleware done --`);
        } catch (err) {
            console.log('[exception] there is no global business middleware file.');
        }

        // 注册路由
        routerLoader(app);
        console.log(`-- [start] router done --`);


        // 启动服务
        try {
            const port = process.env.PORT || 8080;
            const host = process.env.IP || '0.0.0.0';

            // 把 server 句柄挂到 app 上，方便外部关闭
            app.server = app.listen(port, host, () => {
                console.log(`Server running on port: ${port}`);
            });

        } catch (err) {
            console.log(err);
        }


        return app;
    }
}