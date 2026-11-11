const path = require('path');
const merge = require('webpack-merge');
// 基类配置
const baseConfig = require('./webpack.base.js');

// 开发环境webpack配置
const webpackConfig = merge.smart(baseConfig, {
    // 指定开发环境
    mode: 'development',
    // 开发环境output配置
    output: {
        
    },
});
module.exports = webpackConfig;
