/**
 * 加载中间件
 * constroll loader
 * @param { object } app Koa app实例
 * 
 * 加载所有的service,可通过'app.services.${目录}.${文件}'访问
 * 
 * 例子：
 * app/service
 *  |
 *   | -- custom-module
 *    | -- custom-service.js
 *  ==> app.services.customMoudle.customservice
 */

const glob = require('glob');
const path = require('path');
const { sep } = path;

module.exports = (app) => {
    //读取 app/service/**/**.js  下的所有文件
    //const services = require('./service'); //等于下面的代码
    const servicePath = path.resolve(app.businessPath, `.${sep}service`);
    const fileList = glob.sync(path.resolve(servicePath, `.${sep}**${sep}**.js`));

    //  遍历所有文件目录，把内容加载到app.services下
    const service = {};
    fileList.forEach(file => {
        // 提取文件名称
        let name = path.resolve(file);
        // 截取路径 app/service/custom-module/custom-service.js ==> custom-module/custom-service.js
        name = name.substring(name.lastIndexOf(`service${sep}`) + `service${sep}`.length, name.lastIndexOf('.'));

        // 把'-'统一改成驼峰式写法 custom-module/custom-service.js ==> customModule.customservice.js
        name = name.replace(/[_-][a-z]/ig, (s) => s.substring(1).toUpperCase());

        // 挂载service 到内存 app 对象中(这里运用了递归的思想)
        let tempService = service;
        const names = name.split(sep); //[customModule(文件),customService(目录)]
        for (let i = 0, len = names.length; i < len; ++i) {
            if (i === len - 1) { //文件
                const serviceModule = require(path.resolve(file));
                if (typeof serviceModule !== 'function') {
                    console.warn(`[warn] service ${file} 未导出函数，已跳过加载`);
                    return;
                }
                const serviceMoule = serviceModule(app);
                tempService[names[i]] = new serviceMoule;
            } else { //文件夹
                if (!tempService[names[i]]) {
                    tempService[names[i]] = {};
                }
                tempService = tempService[names[i]];
            }
        }
    });

    app.services = service;
}