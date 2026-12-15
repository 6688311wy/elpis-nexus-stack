/**
 * router loader
 * @param { object } app Koa app实例
 * 
 * 解析所有 app/router/下所有 js文件，加载到KoaRouter实例下
 * 
 */


const KoaRouter = require('koa-router');
const glob = require('glob');
const path = require('path');
const { sep } = path;


module.exports = (app) => {
    // 实例化 KoaRouter 实例
    const router = new KoaRouter();

      // 找到elpis路由文件路径
    const elpisRouterPath = path.resolve(__dirname, `..${sep}..${sep}app${sep}router`);
    // 注册所有elpis路由
    const elpisFileList = glob.sync(path.resolve(elpisRouterPath, `.${sep}**${sep}*.js`));
    elpisFileList.forEach((file) => {
        require(path.resolve(file))(app, router);
    })

    // 找到业务路由文件路径
    const businessRouterPath = path.resolve(app.businessPath, `.${sep}router`);
    // 注册所有业务路由
    const businessFileList = glob.sync(path.resolve(businessRouterPath, `.${sep}**${sep}*.js`));
    businessFileList.forEach((file) => {
        require(path.resolve(file))(app, router);
    })

    // 路由兜底（健壮性）
    // module.exports = (app, router) => {
    //     router.get('xxxx/x/x/x/x/', xxController);
    // }
    router.get('*', async (ctx, next) => {
        const homePage = app.options?.homePage ?? '/';
        // 已经处于首页仍无匹配路由时返回 404，避免重定向死循环
        if (ctx.path === homePage) {
            ctx.status = 404;
            return;
        }
        ctx.redirect(homePage);
    })

    // 路由注册到app上
    app.use(router.routes());
    app.use(router.allowedMethods());


}
