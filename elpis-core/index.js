const Koa = require('koa');
const path = require('path');
const { sep } = path; //兼容不同操作系统上斜杠，相当于/

const env = require('./env'); //配置环境变量

module.exports =  {
     start(options = {}) {
        
        const app = new Koa(); // Koa app实例

        app.options = options; //应用配置

        app.baseDir = process.cwd(); //基础目录

        app.businessPath = path.resolve(app.baseDir, `.${sep}app`); //业务目录

        app.env = env(); //环境变量
        console.log(`-- [start] env: ${app.env.get()} --`);

        // 启动服务
        try {
            const port = process.env.PORT || 8080;
            const host = process.env.IP || '0.0.0.0';

            app.listen(port, host, () => {
                console.log(`Server running on port: ${port}`);
            });

        } catch (err) {
            console.error(err);
        }
    }
}