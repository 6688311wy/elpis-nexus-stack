/**
 * API签名验证中间件,签名合法性校验
 */
const md5 = require('md5');
module.exports = (app) => {
    return async (ctx, next) => {
        // 只对API请求做签名校验
        if (ctx.path.indexOf('/api') < 0) {
            return await next();
        }
        const { path, method } = ctx;
        const { headers } = ctx.request;
        const { s_sign: sSign, s_t: st } = headers;

        const signKey = 'kjjs06adcvnjgefdcnmg89kidj32ojgnd88';
        const signature = md5(`${signKey}_${st}`);
        app.logger.info(`[${method} ${path} signature: ${signature}]`);

        if(!sSign || !st || signature !== sSign.toLowerCase() || Date.now() - st > 600000) {
            ctx.status = 200;
            ctx.body = {
                success: false,
                message: 'signature not correct or api request timeout',
                code: 445, //签名失败
            }
            return;
        }
        await next();
    }
}

