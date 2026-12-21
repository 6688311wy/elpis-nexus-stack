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
    const service = {};

    // 读取 elpis/app/service/**/**.js 下所有的文件
    const eplisServicePath = path.resolve(__dirname, `..${sep}..${sep}app${sep}service`);
    const elpisFileList = glob.sync(path.resolve(eplisServicePath, `.${sep}**${sep}**.js`));
    elpisFileList.forEach(file => {
        handleFile(file);
    });

    // 读取 业务/app/service/**/**.js 下所有的文件
    //const services = require('./service'); //等于下面的代码
    const businessServicePath = path.resolve(app.businessPath, `.${sep}service`);
    const businessFileList = glob.sync(path.resolve(businessServicePath, `.${sep}**${sep}**.js`));
    businessFileList.forEach(file => {
        handleFile(file);
    });

    //  把内容加载到app.services下
    function handleFile(file) {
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
                const serviceMoule = require(path.resolve(file))(app);
                tempService[names[i]] = new serviceMoule;
                // tempservice[names[i]] = require(path.resolve(file))(app);
            } else { //文件夹
                if (!tempService[names[i]]) {
                    tempService[names[i]] = {};
                }
                tempService = tempService[names[i]];
            }
        }
    };

    app.services = service;
}