const path = require('path');
const merge = require('webpack-merge');
const MiniCssExtractPlugin = require('mini-css-extract-plugin'); // 提取css到独立文件
const CSSMinimizerPlugin = require('css-minimizer-webpack-plugin'); // 压缩css
const HtmlWebpackInjectAttributesPlugin = require('html-webpack-inject-attributes-plugin'); // 注入html属性
const TerserWebpackPlugin = require('terser-webpack-plugin'); // 压缩js文件

// 基类配置
const baseConfig = require('./webpack.base.js');

// 生产环境webpack配置
const webpackConfig = merge.smart(baseConfig, {
    // 指定生产环境模式
    mode: 'production',
    // 生产环境output配置
    output: {
        filename: 'js/[name]_[chunkhash:8].bundle.js',
        path: path.join(process.cwd(), './app/public/dist/prod/'),
        publicPath: '/dist/prod/',
        crossOriginLoading: 'anonymous', // 跨域加载时，是否需要添加anonymous属性
        // 只清理 prod 产物目录，避免误删上层的 enter.*.tpl 模板
        clean: true,
    },
    module: {
		rules: [{
			test: /\.css$/,
			use: [
				MiniCssExtractPlugin.loader,
				`${require.resolve('happypack/loader')}?id=css`
			]
		}, {
			test: /\.js$/,
			include: [
			  // 处理 elpis 目录
				path.resolve(__dirname, '../../pages'),
				// 处理 业务 目录
				path.resolve(process.cwd(), './app/pages')
			],
			use: [
				`${require.resolve('happypack/loader')}?id=js`
			]
		}]
	},
    
    // webpack不会有大量的hints信息，默认warning，关闭后可以提高打包速度
    // 关闭后，webpack会提示你检查代码，但是不会阻塞打包过程
    performance: {
        hints: false,
    },
    plugins: [
        // 提取 css 公共部分，有效利用缓存
        new MiniCssExtractPlugin({
            filename: 'css/[name]_[chunkhash:8].css',
            chunkFilename: 'css/[name]_[chunkhash:8].css',
        }),
        // 优化并压缩 css 资源
        new CSSMinimizerPlugin(),
        // 浏览器在请求资源时不发送用户的身份凭证
        new HtmlWebpackInjectAttributesPlugin({
            crossorigin: 'anonymous',
        }),
    ],
    optimization: {
        minimize: true,
        minimizer: [
            new TerserWebpackPlugin({
                parallel: true, //利用多核 CPU 的优势来加快压缩速度
                terserOptions: {
                    compress: {
                        drop_console: true,
                    },
                },
            }),
        ],
    },
});

// 生产环境需要把样式提取为独立 css 文件（基础配置默认用 style-loader 内联）
webpackConfig.module.rules = webpackConfig.module.rules.map((rule) => {
    const test = rule.test && rule.test.toString();
    if (test === '/\\.css$/') {
        return { ...rule, use: [MiniCssExtractPlugin.loader, 'css-loader'] };
    }
    if (test === '/\\.less$/') {
        return { ...rule, use: [MiniCssExtractPlugin.loader, 'css-loader', 'less-loader'] };
    }
    return rule;
});

module.exports = webpackConfig;
