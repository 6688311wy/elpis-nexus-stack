/*
 * webpack 基础配置
 */
const glob = require('glob');
const path = require('path');
const fs = require('fs');
const webpack = require('webpack');
const merge = require('webpack-merge');
const { VueLoaderPlugin } = require('vue-loader');
const HtmlWebpackPlugin = require('html-webpack-plugin');

// 动态构造 elpisPageEntries elpisHtmlWebpackPlugins
const elpisPageEntries = {};
const elpisHtmlWebpackPlugins = [];
//获取 elpis/app/pages目录下所有入口文件（entry.xx.js）
const elpisEntryList = path.resolve(__dirname, '../../pages/**/entry.*.js');
glob.sync(elpisEntryList).forEach(file => {
    handleFile(file, elpisPageEntries, elpisHtmlWebpackPlugins);
})

// 动态构造业务页面 businessPageEntries businessHtmlWebpackPlugins
const businessPageEntries = {};
const businessHtmlWebpackPlugins = [];
//获取 app/pages目录下所有入口文件（entry.xx.js）
const businessEntryList = path.resolve(process.cwd(), './app/pages/**/entry.*.js');
glob.sync(businessEntryList).forEach(file => {
    handleFile(file, businessPageEntries, businessHtmlWebpackPlugins);
})

// 构造相关 webpack 处理的数据结构
function handleFile(file, entries = {}, htmlWebpackPlugins = []) {
    const entryName = path.basename(file, '.js');
    // pageName: entry.page1 -> page1
    const pageName = entryName.replace(/^entry\./, '');
    // 构造 entry
    entries[entryName] = file;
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
}

// 加载 业务webpack配置
let buinessWebpackConfig = {};
try {
    buinessWebpackConfig = require(`${process.cwd()}/app/webpack.config.js`);
} catch (e) {
    console.log(e);
}


// webpack 基础配置
module.exports = merge.smart({
    // 公共配置
    //入口配置（单个入口index.js或多个入口配置）
    entry: Object.assign({}, elpisPageEntries, businessPageEntries),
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
                    // 处理elpis目录
                    path.resolve(__dirname, '../../pages'),
                    // 处理业务目录
                    path.resolve(process.cwd(), './app/pages'),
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
        // 业务代码（app/pages）中未安装的公共依赖（vue、@babel/runtime 等）回退到框架的 node_modules 解析
        modules: [
            path.resolve(__dirname, '../../../node_modules'),
            'node_modules',
        ],
        alias: (() => {
            const aliasMap = {};
            const blankModulePath = path.resolve(__dirname, '../libs/blank.js');

            // dashboard 路由扩展配置
            const businessDashboardRouterConfig = path.resolve(process.cwd(), './app/pages/dashboard/router.js');
            aliasMap['$businessDashboardRouterConfig'] = fs.existsSync(businessDashboardRouterConfig) ? businessDashboardRouterConfig : blankModulePath;

            // 业务拓展 schema-view component 拓展配置
            const businessComponentConfig = path.resolve(process.cwd(), './app/pages/dashboard/complex-view/schema-view/components/component-config.js');
            aliasMap['$businessComponentConfig'] = fs.existsSync(businessComponentConfig) ? businessComponentConfig : blankModulePath;

            // 业务拓展 schema-view form-item 拓展配置
            const businessFormItemConfig = path.resolve(process.cwd(), './app/pages/widgets/schema-form/form-item-config.js');
            aliasMap['$businessFormItemConfig'] = fs.existsSync(businessFormItemConfig) ? businessFormItemConfig : blankModulePath;

            // 业务拓展 schema-view search-item 拓展配置
            const businessSearchItemConfig = path.resolve(process.cwd(), './app/pages/widgets/schema-search-bar/search-item-config.js');
            aliasMap['$businessSearchItemConfig'] = fs.existsSync(businessSearchItemConfig) ? businessSearchItemConfig : blankModulePath;

            return {
                // 业务可控别名（文件不存在时回退到空白模块）
                ...aliasMap,
                'vue': require.resolve('vue'),
                '@babel/runtime/helpers/toConsumableArray': require.resolve('@babel/runtime/helpers/toConsumableArray'),
                '@babel/runtime/helpers/defineProperty': require.resolve('@babel/runtime/helpers/defineProperty'),
                '@babel/runtime/helpers/asyncToGenerator': require.resolve('@babel/runtime/helpers/asyncToGenerator'),
                '@babel/runtime/regenerator': require.resolve('@babel/runtime/regenerator'),
                $elpisPages: path.resolve(__dirname, '../../pages'),
                $elpisCommon: path.resolve(__dirname, '../../pages/common'),
                $elpisCurl: path.resolve(__dirname, '../../pages/common/curl.js'),
                $elpisUtils: path.resolve(__dirname, '../../pages/common/utils.js'),

                $elpisWidgets: path.resolve(__dirname, '../../pages/widgets'),
                $elpisHeaderContainer: path.resolve(__dirname, '../../pages/widgets/header-container/header-container.vue'),
                $elpisSchemaForm: path.resolve(__dirname, '../../pages/widgets/schema-form/schema-form.vue'),
                $elpisSchemaTable: path.resolve(__dirname, '../../pages/widgets/schema-table/schema-table.vue'),
                $elpisSchemaSearchBar: path.resolve(__dirname, '../../pages/widgets/schema-search-bar/schema-search-bar.vue'),

                $elpisStore: path.resolve(__dirname, '../../pages/store'),
                $elpisBoot: path.resolve(__dirname, '../../pages/boot.js'),
            }
        })()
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
        ...elpisHtmlWebpackPlugins,
        ...businessHtmlWebpackPlugins,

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
}, buinessWebpackConfig);

