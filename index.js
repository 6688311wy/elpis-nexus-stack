// 引入elpis-core
const ElpisCore = require('./elpis-core');


/**
 * 启动elpis服务
 * @param {*} options 服务配置项，透传到 elpis-core
 * @returns 
 */
module.exports = {
    /**
     * 服务端基础
     */
    Controller: {
        Base: require('./app/controller/base.js'),
    },
    Service: {
        Base: require('./app/service/base.js'),
    },

    /**
     * 编译构建前端工程
     * @param env 环境变量， local/production
     */
    frontendBuild(env) {
        // 前端工程化模块按需加载，避免仅启动服务时加载 webpack 工具链
        if (env === 'local') {
            require('./app/webpack/dev.js')();
        } else if (env === 'production') {
            require('./app/webpack/prod.js')();
        }
    },

    serverStart(options = {}) {
        const app = ElpisCore.start(options);
        return app;
    }
};
