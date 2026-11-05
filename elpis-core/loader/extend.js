/**
 * 加载中间件
 * extend loader
 * @param { object } app Koa app实例
 * 
 * 加载所有的extend,可通过'app.extends.${目录}.${文件}'访问
 * 
 * 例子：
 * app/extend
 *  |
 *    | -- custom-extend.js
 *  ==> app.extend.customExtend 访问
 */

const glob = require('glob');
const path = require('path');
const { sep } = path;

module.exports = (app) => {
    //读取 app/extend/**.js  下的所有文件
    //const extends = require('./extend'); //等于下面的代码
    const extendPath = path.resolve(app.businessPath, `.${sep}extend`);
    const fileList = glob.sync(path.resolve(extendPath, `.${sep}**${sep}**.js`));

    //  遍历所有文件目录，把内容加载到app.extend下
    const extend = {};
    fileList.forEach(file => {
        // 提取文件名称
        let name = path.resolve(file);
        // 截取路径 app/extend/custom-extend.js ==> custom-extend
        name = name.substring(name.lastIndexOf(`extend${sep}`) + `extend${sep}`.length, name.lastIndexOf('.'));

        // 把'-'统一改成驼峰式写法 custom-module/custom-extend.js ==> customModule.customextend.js
        name = name.replace(/[_-][a-z]/ig, (s) => s.substring(1).toUpperCase());

        // 过滤app已经存在的key
        for (let key in app) {
            if (key === name) {
                console.log(`extend load error name: ${name} already exists`);
                return;
            }
        }
        // 挂载extend 到内存 app 对象中
        app[name] = require(path.resolve(file))(app);

    });

    app.extends = extend;
}