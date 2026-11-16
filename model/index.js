const glob = require('glob');
const path = require('path');
const { sep } = path;
/**
 * 模型解析 model 配置，并返回组织且继承后的数据结构
 * [{
 * model: ${model}
 * project:{
        * proj1:{proj1},
        * proj2:{proj2},
    * },
  * },...]
 */
module.exports = (app) => {
    const modelList = [];
    // 遍历当前文件夹，构造模型数据结构，挂载到 modelList 中
    const modelPath = path.resolve(app.baseDir, `.${sep}model`);
    const fileList = glob.sync(path.resolve(modelPath, `.${sep}**${sep}*.js`));
    fileList.forEach((file) => {
        if (file.indexOf('index.js') > -1) { return; }
        // 区分配置类型
        console.log(file);
        const type = file.indexOf(`${sep}project${sep}`) > -1 ? 'project' : 'model'; //打印出来文件每行路径

        if (type === 'project') {

        }

        if (type === 'model') {

        }


    })


}
