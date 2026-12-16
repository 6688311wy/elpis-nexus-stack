/*
 * webpack 基础配置
 */
const glob = require('glob');
const path = require('path');
const webpack = require('webpack');
const { VueLoaderPlugin } = require('vue-loader');
const HtmlWebpackPlugin = require('html-webpack-plugin');

// 动态构造 pageEntries htmlWebpackPlugins
const pageEntries = {};
const htmlWebpackPlugins = [];

//获取app/pages目录下所有入口文件（entry.xx.js）
const entryList = path.resolve(__dirname, '../../pages/**/entry.*.js');
glob.sync(entryList).forEach(file => {
    const entryName = path.basename(file, '.js');
    // pageName: entry.page1 -> page1
    const pageName = entryName.replace(/^entry\./, '');
    // 构造 entry
    pageEntries[entryName] = file;
    // 构造最终渲染的页面文件，命名 enter.{page}.tpl 与 view controller 渲染路径对齐
    htmlWebpackPlugins.push(
        new HtmlWebpackPlugin({
            //产物（最终模板）输出路径，需与 view controller 渲染路径一致：dist/enter.{page}.tpl
            filename: path.resolve(process.cwd(), './app/public/dist/', `enter.${pageName}.tpl`),
            // 指定要使用的模板文件（源模板实际文件名：app/view/entry.tpl）
            template: path.resolve(__dirname, '../../view/entry.tpl'),
            // 要注入的代码块
            chunks: [entryName],
        })
    )
})

module.exports = {
    //入口配置（单个入口index.js或多个入口配置）
    entry: pageEntries,
    //产物输出路径,因为开发和生产环境的输出路径不同，所以需要在各自环境中自行配置
    output: {},
    //模板解析配置（决定了要加载解析哪些模块，以及用什么方式去解析）
    module: {
        rules: [
            {
                test: /\.vue$/,
                use: {
                    loader: require.resolve('vue-loader'),
                }
            },
            {
                test: /\.js$/,
                include: [
                    // 只对业务代码进行 babel, 加快webpack打包速度
                    path.resolve(__dirname, '../../pages'),
                ],
                use: {
                    loader: require.resolve('babel-loader'),
                }
            },
            {
                test: /\.(png|jpg?g|gif)(\?.+)?$/,
                use: {
                    loader: require.resolve('url-loader'),
                    options: {
                        limit: 300,
                        esModule: false,
                    }
                }
            },
            {
                test: /\.css$/,
                use: [
                    require.resolve('style-loader'),
                    require.resolve('css-loader'),
                ],
            },
            {
                test: /\.less$/,
                use: [
                    require.resolve('style-loader'),
                    require.resolve('css-loader'),
                    require.resolve('less-loader'),
                ],
            },
            {
                test: /\.(eot|svg|ttf|woff|woff2)(\?\S*)?$/,
                use: require.resolve('file-loader'),
            }
        ]
    },
    // 配置模块解析的具体行为（定义webpack 在打包时，如何找到并解析具体模块的路径）
    resolve: {
        extensions: ['.js', '.vue', '.less', '.css'],
        alias: {
            $pages: path.resolve(__dirname, '../../pages'),
            $common: path.resolve(__dirname, '../../pages/common'),
            $widgets: path.resolve(__dirname, '../../pages/widgets'),
            $store: path.resolve(__dirname, '../../pages/store'),
        },
    },
    // 配置webpack插件
    plugins: [
        //处理.vue文件，这个插件是必须的
        //它只是能将你定义过的其他规则复制并应用到.vue文件里
        //例如：如果有一条规则/\.js$/，那么它也会应用到.vue文件里<script>板块
        new VueLoaderPlugin(),
        //把第三方库暴露到 window context 上
        new webpack.ProvidePlugin({
            Vue: 'vue',
            axios: 'axios',
            _: 'lodash',
        }),
        // 定义全局变量
        new webpack.DefinePlugin({
            _VUE_OPTIONS_API: 'true', //支持vue解析optionsAPI
            _VUE_PROD_DEVTOOLS: 'false', //禁用vue调试工具
            _VUE_PROD_HYDRATION_MISMATCH_DETAILS_: 'false', //禁用生产环境显示'水合'信息
        }),
        // 构造最终渲染页面模板
        ...htmlWebpackPlugins,

    ],
    // 配置打包输出优化（配置代码分割，模块合并、缓存、TreeShaing, 压缩等优化策略）
    optimization: {
        /**
         * 把JS文件打包成3种类型：
         * 1. vendor: 第三方 lib 库，基本不会改动，除非依赖版本升级
         * 2.common: 业务组件代码的公共部分抽取出来，改动较少
         * 3.entry.{page}: 不同页面 entry 里面的业务组件代码差异部分，会经常改动
         * 目的：把改动和引用频率不同 js 区分出来，以达到更好利用浏览器缓存的效果
         */
        splitChunks: { //分包规则
            chunks: 'all', //对同步和异步模块都进行分割
            maxAsyncRequests: 10, //每次异步加载的最大并行请求数
            maxInitialRequests: 10, //入口点最大并行请求数
            cacheGroups: {
                vendor: { //第三方依赖库
                    test: /[\\/]node_modules[\\/]/, //打包 node_modules 下的文件
                    name: 'vendor', //模块名称
                    priority: 20, //优先级 数字越大优先级越高
                    enforce: true, //是否强制 true 表示强制打包
                    reuseExistingChunk: true, //复用已有的公共的 chunk
                },
                common: { //公共模块
                    test: /[\\/]common|widgets|store[\\/]/, //打包 common,widgets,store 下的文件
                    name: 'common', //模块名称
                    minChunks: 2, //被两处引用即被引用为公共模块
                    maxSize: 1,
                    priority: 10, //优先级 数字越大优先级越高
                    reuseExistingChunk: true, //复用已有的公共的 chunk
                }
            },

        },
        // 将 webpack 运行时生成的代码打包到runtime.js文件中
        runtimeChunk: true,


    }
}

