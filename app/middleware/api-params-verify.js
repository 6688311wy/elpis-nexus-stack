/**
 *API参数校验
 */
const Ajv = require('ajv');
const ajv = new Ajv();

module.exports = (app) => {
    return async (ctx, next) => {
        const $schema = "https://json-schema.org/draft/2020-12/schema";

        // 只对API请求做签名校验
        if (ctx.path.indexOf('/api' < 0)) {
            return await next();
        }
        const { body, query, headers } = ctx.request;
        const { params, path, methods } = ctx;

        app.logger.info(`[${methods} ${path} body: ${JSON.stringify(body)}]`);
        app.logger.info(`[${methods} ${path} query: ${JSON.stringify(query)}]`);
        app.logger.info(`[${methods} ${path} params: ${JSON.stringify(params)}]`);
        app.logger.info(`[${methods} ${path} headers: ${JSON.stringify(headers)}]`);

        const schema = app.routerSchema[path]?.[methods.toLowerCase()];
        if (!schema) {
            return await next();
        }

        let valid = true;
        let validate; //ajv校验器

        // 校验 headers 参数
        if (valid && headers && schema.headers) {
            schema.headers.$schema = $schema; // 将 headers 参数的 schema 规范设置为 JSON Schema 规范
            validate = ajv.compile(schema.headers); //校验编辑器
            valid = validate(headers); // 校验 headers 参数是否符合 JSON Schema 规范
        }

        // 校验 body 参数
        if (valid && body && schema.body) {
            schema.body.$schema = $schema; // 将 body 参数的 schema 规范设置为 JSON Schema 规范
            validate = ajv.compile(schema.body); //校验编辑器
            valid = validate(body); // 校验 body 参数是否符合 JSON Schema 规范
        }

        // 校验 query 参数
        if (valid && query && schema.query) {
            schema.query.$schema = $schema; // 将 query 参数的 schema 规范设置为 JSON Schema 规范
            validate = ajv.compile(schema.query); //校验编辑器
            valid = validate(query); // 校验 query 参数是否符合 JSON Schema 规范
        }

        // 校验 params 参数
        if (valid && params && schema.params) {
            schema.params.$schema = $schema; // 将 params 参数的 schema 规范设置为 JSON Schema 规范
            validate = ajv.compile(schema.params); //校验编辑器
            valid = validate(params); // 校验 params 参数是否符合 JSON Schema 规范
        }

        if (!valid) {
            ctx.status = 200;
            ctx.body = {
                success: false,
                message: `request validate fail: ${ajv.errorsText(validate.errors)}`,
                code: 442, //参数校验失败
            }
            return;
        }
        await next();
    }
}