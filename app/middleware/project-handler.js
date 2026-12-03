/**
 * projectHandler 相关项目头处理中间件
 * @param {object} app 应用实例
 * @returns {function} koa 中间件
 */
module.exports = (app) => {
    return async (ctx, next) => {
        // 只对业务 API 进行 proj_key 处理
        if (ctx.path.indexOf('/api/proj/') < 0) {
            return next();
        }
        // 从请求头中获取 projKey
        const { proj_key: projKey } = ctx.request.headers;
        if (!projKey) {
            ctx.body = {
                success: false,
                msg: 'proj_key is required',
                code: 446,
            };
            return;
        }

        ctx.projKey = projKey;
        await next();
    };
}
