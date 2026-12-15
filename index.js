// 引入elpis-core
const ElpisCore = require('./elpis-core');
// 引入前端工程化配置
const FEBuildDev = require('./app/webpack.dev.js');
const FEBuildProd = require('./app/webpack/prod.js');


/**
 * 启动elpis服务
 * @param {*} options 服务配置项，透传到 elpis-core
 * @returns 
 */
module.exports = {
    /**
     * 编译构建前端工程
     * @param env 环境变量， dev/production
     */
    frontendBuild(env) {
        if (env === 'local') {
            FEBuildDev();
        } else if (env === 'production') {
            FEBuildProd();
        }
    },

    serverStart(options = {}) {
        const app = ElpisCore.start(options);
        return app;
    }
};
