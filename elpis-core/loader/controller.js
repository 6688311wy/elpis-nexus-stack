/**
 * 加载中间件
 * constroll loader
 * @param { object } app Koa app实例
 * 
 * 加载所有的controller,可通过'app.controllers.${目录}.${文件}'访问
 * 
 * 例子：
 * app/controller
 *  |
 *   | -- custom-module
 *    | -- custom-controller.js
 *  ==> app.controllers.customMoudle.customController
 */

const glob = require('glob');
const path = require('path');
const { sep } = path;

module.exports = (app) => {
    //读取 app/controller/**/**.js  下的所有文件
    //const controllers = require('./controller'); //等于下面的代码
    const controllerPath = path.resolve(app.businessPath, `.${sep}controller`);
    const fileList = glob.sync(path.resolve(controllerPath, `${sep}**${sep}**.js`));

    //  遍历所有文件目录，把内容加载到app.controllers下
    const controller = {};
    fileList.forEach(file => {
        // 提取文件名称
        let name = path.resolve(file);
        // 截取路径 app/controller/custom-module/custom-controller.js ==> custom-module/custom-controller.js
        name = name.substring(name.lastIndexOf(`controller${sep}`) + `controller${sep}`.length, name.lastIndexOf('.'));

        // 把'-'统一改成驼峰式写法 custom-module/custom-controller.js ==> customModule.customController.js
        name = name.replace(/[_-][a-z]/ig, (s) => s.substring(1).toUpperCase());

        // 挂载controller 到内存 app 对象中(这里运用了递归的思想)
        let tempController = controller;
        const names = name.split(sep);
        for (let i = 0, len = names.length; i < len; ++i) {
            if (i === len - 1) { //文件 controller下面是一个类
                const controllerMoule = require(path.resolve(file))(app);
                tempController[names[i]] = new controllerMoule;

                // tempController[names[i]] = require(path.resolve(file))(app);
            } else { //文件夹
                if (!tempController[names[i]]) {
                    tempController[names[i]] = {};
                }
                tempController = tempController[names[i]];
            }
        }
    });

    app.controllers = controller;
}