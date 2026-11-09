const log4js = require('log4js');

/**
 * 日志工具
 * 外部调用 app.logger.info   app.logger.error 等方法
 * 测试环境、正式环境 打印日志：app.logger.info('123', projectList);
 */

module.exports = (app) => {
    let logger;
    if (app.env.isLocal()) {
        logger = console; //打印在控制台
    } else {
        // 把日志输出并落地到磁盘（日志落盘）
        log4js.configure({
            appenders: {
                console: {
                    type: 'console',
                },
                //日志文件切分
                dateFile: {
                    type: 'dateFile',
                    filename: './logs/application.log',
                    pattern: 'yyyy-MM-dd.log',
                }
            },
            // 日志级别
            categories: {
                default: {
                    appenders: ['console', 'dateFile'],
                    level: 'trace',
                }
            }
        })
        logger = log4js.getLogger();
    }
    return logger;
}
