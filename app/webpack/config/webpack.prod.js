const path = require('path');
const merge = require('webpack-merge');
const os = require('os');
const HappyPack = require('happypack'); //多线程打包
const MiniCssExtractPlugin = require('mini-css-extract-plugin'); // 提取css到独立文件
const CleanWebpackPlugin = require('clean-webpack-plugin'); // 清理 public/dist 目录
const CSSMinimizerPlugin = require('css-minimizer-webpack-plugin'); // 压缩css
const HtmlWebpackInjectAttributesPlugin = require('html-webpack-inject-attributes-plugin'); // 注入html属性
const TerserWebpackPlugin = require('terser-webpack-plugin'); // 压缩js文件

// 多线程 build 设置
const happypackCommonConfig = {
    debug: true,
    threadPool: HappyPack.ThreadPool({ size: os.cpus().length }),
}
// 基类配置
const baseConfig = require('./webpack.base.js');

// 生产环境webpack配置
const webpackConfig = merge.smart(baseConfig, {
    // 指定生产环境模式
    mode: 'production',
    // 生产环境output配置
    output: {
        filename: 'js/[name]_[chunkhash:8].bundle.js',
        path: path.join(process.cwd(), './app/public/dist/prod'),
        publicPath: '/dist/prod',
        crossOriginLoading: 'anonymous', // 跨域加载时，是否需要添加anonymous属性
    },
    module: {
        rules: [{
            test: /\.css$/,
            use: [
                MiniCssExtractPlugin.loader,
                'happypack/loader?id=css',
            ],
        },
        {
            test: /\.js$/,
            include: [
                // 只对业务代码进行bebal、加快webpack打包速度
                path.resolve(process.cwd(), './app/pages'),
            ],
            use: [
                'happypack/loader?id=js',
            ],
        },
        ]
    },
    // webpack不会有大量的hints信息，默认warning，关闭后可以提高打包速度
    // 关闭后，webpack会提示你检查代码，但是不会阻塞打包过程
    performance: {
        hints: false,
    },
    plugins: [
        // 每次 build 前，清空 public/dist 目录
        new CleanWebpackPlugin(['public/dist'], {
            root: path.resolve(process.cwd(), './app/'),
            exclude: [],
            verbose: true,
            dry: false,
        }),
        // 提取 css 公共部分，有效利用缓存
        new MiniCssExtractPlugin({
            chunkFilename: 'css/[name]_[chunkhash:8].css',
        }),
        // 优化并压缩 css 资源
        new CSSMinimizerPlugin(),
        // 多线程打包js，加快打包速度
        new HappyPack({
            ...happypackCommonConfig,
            id: 'js',
            loaders: [`babel-loader?${JSON.stringify({
                presets: ['@babel/preset-env'],
                plugins: ['@babel/plugin-transform-runtime'],
            })}`],
        }),
        // 多线程打包css，加快打包速度
        new HappyPack({
            ...happypackCommonConfig,
            id: 'css',
            loaders: [{
                path: 'css-loader',
                options: {
                    importLoaders: 1,
                },
            }],
        }),
        // 浏览器在请求资源时不发送用户的身份凭证
        new HtmlWebpackInjectAttributesPlugin({
            crossOriginLoading: 'anonymous',
        })
    ],
    optimization: {
        // 使用 TerserPlugin 的并发和缓存，提升压缩阶段性能
        // 清理 console.log
        minimize: true,
        minimizer: [
            new TerserWebpackPlugin({
                parallel: true, //利用多核 CPU 的优势来加快压缩速度
                cache: true, // 开启缓存，提高压缩速度
                terserOptions: {
                    compress: {
                        drop_console: true,
                    },
                },
            }),
        ],
    }


});
module.exports = webpackConfig;
