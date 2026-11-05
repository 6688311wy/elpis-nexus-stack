/**
 * 加载中间件
 * middleware loader
 * @param { object } app Koa app实例
 * 
 * 加载所有的middleware,可通过'app.middlewares.${目录}.${文件}'调用
 * 
 * 例子：
 * app/middleware
 *  |
 *   | -- custom-module
 *    | -- custom-middleware.js
 *  ==> app.middlewares.customMoudle.customMiddleware
 */

const glob = require('glob');
const path = require('path');
const { sep } = path;

module.exports = (app) => {
    //读取 app/middleware/**/**.js  下的所有文件
    //const middlewares = require('./middleware'); //等于下面的代码
    const middlewarePath = path.resolve(app.businessPath, `.${sep}middleware`);
    const fileList = glob.sync(path.resolve(middlewarePath, `.${sep}**${sep}**.js`));

    //  遍历所有文件目录，把内容加载到app.middlewares下
    const middlewares = {};
    fileList.forEach(file => {
        // 提取文件名称
        let name = path.resolve(file);
        // 截取路径 app/middleware/custom-module/custom-middleware.js ==> custom-module/custom-middleware.js
        name = name.replace(middlewarePath, '').replace(sep, '');
        // name = name.substring(name.lastIndexOf(`middleware${sep}`) + `middleware${sep}`.length, name.lastIndexOf('.'));

        // 把'-'统一改成驼峰式写法 custom-module/custom-middleware.js ==> customModule.customMiddleware.js
        name = name.replace(/-/g, (match) => match.toUpperCase());
        // name = name.replace(/[_-][a-z]/ig, (s) => s.substring(1).toUpperCase());

        // 挂载middleware 到内存 app 对象中(这里运用了递归的思想)
        let tempMiddleware = middlewares;
        const names = name.split(sep);
        names.forEach((item, index) => {
            if (index === names.length - 1) {
                tempMiddleware[item] = require(file);
            } else {
                if (!tempMiddleware[item]) {
                    tempMiddleware[item] = {};
                }
                tempMiddleware = tempMiddleware[item];
            }
        });

        // for (let i = 0, len = names.length; i < len; ++i) {
        //     if (i === len - 1) {
        //         tempMiddleware[names[i]] = require(path.resolve(file))(app);
        //     } else {
        //         if (!tempMiddleware[names[i]]) {
        //             tempMiddleware[names[i]] = {};
        //         }
        //         tempMiddleware = tempMiddleware[names[i]];
        //     }
        // }
    });

    app.middlewares = middlewares;
}