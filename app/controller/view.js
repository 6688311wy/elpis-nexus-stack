module.exports = (app) => {
    return class ViewController {
        /**
         * 渲染页面
         * @param {object} ctx 上下文
         */
        async renderPage(ctx) {
            const { query } = ctx.request;
            const { page } = ctx.params; // koa-router 的路由参数挂在 ctx.params 上
            app.logger.info(`[viewController] query: ${JSON.stringify(query)}`);
            app.logger.info(`[viewController] params: ${JSON.stringify(ctx.params)}`);

            await ctx.render(`dist/enter.${page}`, {
                projKey: query?.proj_key ?? '', // entry.tpl 中注入 window.projKey
                name: app.options?.name,
                env: app.env.get(),
                option: JSON.stringify(app.options)
            });
        }
    }
}