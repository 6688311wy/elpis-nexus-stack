/**
 * config loader
 * @param {object} app koa 实例
 * 
 * 配置区分 本地/测试/生产环境,通过 env 环境读取不同文件配置 env.config
 * 通过env.config 覆盖 default.config 加载到 app.config 中
 * 
 * 目录下对应的config配置
 * 默认配置 config/config.default.js
 * 本地环境 config/config.local.js
 * 测试环境 config/config.test.js
 * 生产环境 config/config.prod.js
 */


const path = require('path');
const { sep } = path;

module.exports = (app) => {
    // 找到 config/ 目录
    const configPath = path.resolve(app.baseDir, `.${sep}config`);

    // 获取 default.config
    const defaultConfig = {};
    try {
        defaultConfig = require(path.resolve(configPath, `${sep}config.default.js`));
    } catch (error) {
        console.log('[exception] there is no default.config file');
    }

    // 获取env.config
    const envConfig = {};
    try {
        if (app.env.isLocal()) { // 本地环境
            envConfig = require(path.resolve(configPath, `${sep}config.local.js`));
        }
        else if (app.env.isBeta()) { // 测试环境
            envConfig = require(path.resolve(configPath, `${sep}config.beta.js`));
        }
        else if (app.env.isProduction()) { // 生产环境
            envConfig = require(path.resolve(configPath, `${sep}config.prod.js`));
        }
    } catch (error) {
        console.log('[exception] there is no env.config file');
    }

    // 覆盖并加载 config 配置
    app.config = Object.assign({}, defaultConfig, envConfig);



}
