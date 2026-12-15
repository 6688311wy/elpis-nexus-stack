// 本地开发启动 devServer
const express = require('express');
const path = require('path');
const webpack = require('webpack');
const consoler = require('consoler');
const devMiddleware = require('webpack-dev-middleware');
const hotMiddleware = require('webpack-hot-middleware');

module.exports = () => {
    // 从webpack.dev.js中获取 webpack 配置和 devServer 配置
    const { webpackConfig, DEV_SERVER_CONFIG } = require('./config/webpack.dev.js');

    // 创建 express 应用
    const app = express();
    const compiler = webpack(webpackConfig);

    // 指定静态文件目录
    app.use(express.static(path.join(__dirname, '../public/dist')));

    // 引用devMiddleware 中间插件 （监控文件改动）
    // 落地文件：将非 html 文件写入磁盘，避免在内存中存储
    // 资源路径：指定资源的公共路径，用于在浏览器中访问
    // headers 配置：配置跨域请求的 headers
    app.use(devMiddleware(compiler, {
        // 落地文件
        writeToDisk: (filePath) => filePath.endsWith('.tpl'),

        // 资源路径
        publicPath: webpackConfig.output.publicPath,

        // headers 配置
        headers: {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, PATCH, OPTIONS',
            'Access-Control-Allow-Headers': 'X-Requested-With, Content-Type, Authorization',
        },
        stats: { //打印日志要有颜色
            colors: true,
        },
    }));

    // 引用 hotMiddleware 中间插件 （实现热更新通讯）
    app.use(hotMiddleware(compiler, {
        path: `/${DEV_SERVER_CONFIG.HMR_PATH}`,
        log: () => { },
    }));

    consoler.info('请等待webpack初次构建完成提示...')

    // 启动devServer
    const port = DEV_SERVER_CONFIG.PORT;
    const server = app.listen(port, () => {
        consoler.info(`devServer 启动成功，监听端口：${port}`);
    });

    // 捕获端口冲突等启动错误，避免 unhandled 直接让进程崩
    server.on('error', (err) => {
        if (err.code === 'EADDRINUSE') {
            consoler.error(`端口 ${port} 已被占用，请先关闭占用进程后再运行`);
            consoler.error(`Windows 可执行: Get-NetTCPConnection -LocalPort ${port} | Select-Object OwningProcess -Unique`);
        } else {
            consoler.error(`devServer 启动失败: ${err.message}`);
        }
        process.exit(1);
    });

    // Ctrl+C 退出时优雅关闭 devServer
    process.on('SIGINT', () => {
        consoler.info('devServer 已关闭');
        server.close(() => process.exit(0));
    });
}
