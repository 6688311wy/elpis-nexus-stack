const webpack = require('webpack');
const webpackBaseConfig = require('./config/webpack.base.js');
console.log('\nbuilding... \n');

webpack(webpackBaseConfig, (err, stats) => {
    if(err){
        console.log(err);
        return;
    }
    process.stdout.write(`${stats.toString({ //流式输出
        colors: true, //在控制台输出颜色信息
        modules: false, //不显示每个模块的打包信息
        children: false, //不显示子编译任务的信息
        chunks: false, //不显示每个代码块信息
        chunkModules: true, //显示代码块中的模块信息
    })}\n`);
});