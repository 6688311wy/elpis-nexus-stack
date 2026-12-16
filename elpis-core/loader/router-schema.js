/**
 * router-schema loader
 * @param { object} app Koa app实例
 * 
 * 通过'json-schema & ajv' 对规则进行约束，配合 api-params-verify 中间件使用，实现路由参数的校验
 * 
 * app/router.schema/**.js
 * 
 * 输出：
 * app.routerSchemas = {
 *     '${api1}': ${jsonSchema},
 *     '${api2}': ${jsonSchema},
*      '${api3}': ${jsonSchema},
 *     '${api4}': ${jsonSchema},
 *     ...
 * }
 * 
 */

const glob = require('glob');
const path = require('path');
const { sep } = path;


module.exports = (app) => {
    let routerSchema = {};

    //读取 app/router.schema/**.js  下的所有文件
    const elpisRouterSchemaPath = path.resolve(__dirname, `..${sep}..${sep}app${sep}router-schema`);
    const elpisFileList = glob.sync(path.resolve(elpisRouterSchemaPath, `.${sep}**${sep}**.js`));
    elpisFileList.forEach(file =>{
        handleFile(file);
    });

    // 读取 业务/app/middleware/**/**.js 下所有的文件
    const businessMiddlewarePath = path.resolve(app.businessPath, `.${sep}router-schema`);
    const businessFileList = glob.sync(path.resolve(businessMiddlewarePath, `.${sep}**${sep}**.js`));
    businessFileList.forEach(file =>{
        handleFile(file);
    });

    // 注册所有 routerSchema, 使得可以 ‘app.routerSchemas’ 访问到
    function handleFile(file) {
        routerSchema = {
            ...routerSchema,
            ...require(path.resolve(file)),
        }
    };
    app.routerSchemas = routerSchema;

}
