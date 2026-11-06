module.exports = (app) => class BaseController {
    /**
     * controller 基类
     * 统一收拢 controller 的公共方法
     */
    constructor() {
        this.app = app;
        this.config = app.config;
        this.services = app.services;
    }

     /**
      * 接口公共方法封装
      * API处理成功时统一返回的结构
      * @param {object} ctx 上下文
      * @param {object} data 核心数据
      * @param {object} metaData 附加数据
      */
     success(ctx, data = {}, metaData = {}) {
        ctx.status = 200;
        ctx.body = {
            success: true,
            data,
            metaData
        }
     }
    /**
     * 接口公共方法封装
     * API处理失败时统一返回的结构
     * @param {object} ctx 上下文
     * @param {string} message 错误信息
     * @param {object} code 错误码
     */
    fail(ctx, message, code){
        // ctx.status = 400;
        ctx.body = {
            success: false,
            message,
            code
        }
    }



}
