const superagent = require('superagent');
module.exports = (app) => class BaseService {
    /**
     * service 基类
     * 统一收拢 service 的公共方法
     */
    constructor() {
        this.app = app;
        this.config = app.config;
        this.curl = superagent; // 依赖包：用于发送http请求
    }

}
