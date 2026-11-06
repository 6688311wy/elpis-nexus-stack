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
  const controller = {};

  // 读取 elpis/app/controller/**/**.js 下所有的文件
  const eplisControllerPath = path.resolve(__dirname, `..${sep}..${sep}app${sep}controller`);
  const elpisFileList = glob.sync(path.resolve(eplisControllerPath, `.${sep}**${sep}**.js`));
  elpisFileList.forEach(file => {
    handleFile(file);
  });

  // 读取 业务/app/controller/**/**.js 下所有的文件
  const businessControllerPath = path.resolve(app.businessPath, `.${sep}controller`);
  const businessFileList = glob.sync(path.resolve(businessControllerPath, `.${sep}**${sep}**.js`));
  businessFileList.forEach(file => {
    handleFile(file);
  });

  // 把内容加载到 app.controller 下
  function handleFile(file) {
    // 提取文件名称
    let name = path.resolve(file);

    // 截取路径 app/controller/custom-module/custom-controller.js => custom-module/custom-controller
    name = name.substring(name.lastIndexOf(`controller${sep}`) + `controller${sep}`.length, name.lastIndexOf('.'));

    // 把 '-' 统一改为驼峰式，custom-module/custom-controller.js => customModule.customController
    name = name.replace(/[_-][a-z]/ig, (s) => s.substring(1).toUpperCase());

    // 挂载 controller 到内存 app 对象中 
    let tempController = controller;
    const names = name.split(sep); // [ customModule(目录), customController(文件) ]
    for (let i = 0, len = names.length; i < len; ++i) {
      if (i === len - 1) { // 文件
        const controllerModule = require(path.resolve(file));
        if (typeof controllerModule !== 'function') {
          console.warn(`[warn] controller ${file} 未导出函数，已跳过加载`);
          return;
        }
        const ControllerMoule = controllerModule(app);
        tempController[names[i]] = new ControllerMoule();
      } else { // 文件夹
        if (!tempController[names[i]]) {
          tempController[names[i]] = {};
        }
        tempController = tempController[names[i]];
      }
    }
  }

  app.controller = controller;
}