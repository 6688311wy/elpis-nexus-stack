/**
 * 运行时异常错误处理，兜底所有异常
 * @param {[object]} app koa 实例
 */
module.exports = (app) => {
	return async (ctx, next) => {
		try {
 			await next();
		} catch(err) {
			// 异常处理
			const { status, message, detail } = err;

			app.logger.info(JSON.stringify(err));
			app.logger.error('[-- exception --]:', err);
			app.logger.error('[-- exception --]:', status, message, detail);

			if (message && message.indexOf('template not found') > -1) {
				// 页面重定向
                // 302 临时定向，浏览器会继续请求目标资源; 301 永久定向，浏览器会直接跳转到目标资源
				ctx.status = 302; // 临时重定向
				ctx.redirect(`${app.options?.homePage}`);
				return;
			}

			const resBody = {
				succes: false,
				code: 50000,
				message: '网络异常 请稍后重试'
			}

			ctx.status = 200;
			ctx.body = resBody;
		}
	}
}