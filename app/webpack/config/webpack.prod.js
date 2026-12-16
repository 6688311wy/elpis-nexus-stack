const path = require('path');
const merge = require('webpack-merge');

const MiniCssExtractPlugin = require('mini-css-extract-plugin');
const CSSMinimizerPlugin = require('css-minimizer-webpack-plugin');
const HtmlWebpackInjectAttributesPlugin = require('html-webpack-inject-attributes-plugin')
const TerserWebpackPlugin = require('terser-webpack-plugin');

// 基类配置
const baseConfig = require('./webpack.base.js');

// 生产环境 webpack 配置
const webpackConfig = merge.smart(baseConfig, {
	// 指定生产环境模式
	mode: 'production',
	// 生产环境的 output 配置
	output: {
		filename: 'js/[name]_[chunkhash:8].bundle.js',
		path: path.join(process.cwd(), './app/public/dist/prod/'),
		publicPath: '/dist/prod/',
		crossOriginLoading: 'anonymous',
		// 构建前自动清理产物目录（只清理 prod，保留上层的 enter.*.tpl）
		clean: true
	},
	module: {
		rules: [{
			test: /\.css$/,
			use: [
				MiniCssExtractPlugin.loader,
				{
					loader: require.resolve('css-loader'),
					options: {
						importLoaders: 1
					}
				}
			]
		}, {
			test: /\.js$/,
			include: [
				// 处理 elpis 目录
				path.resolve(__dirname, '../../pages'),
				// 处理 业务 目录
				path.resolve(process.cwd(), './app/pages')
			],
			use: [{
				loader: require.resolve('babel-loader'),
				options: {
					presets: [require.resolve('@babel/preset-env')],
					plugins: [require.resolve('@babel/plugin-transform-runtime')]
				}
			}]
		}]
	},
	// webpack 不会有大量 hints 信息，默认为 warning
	performance: {
		hints: false
	},
	plugins: [
		// 提取 css 的公共部分，有效利用缓存
		new MiniCssExtractPlugin({
			chunkFilename: 'css/[name]_[contenthash:8].bundle.css',
		}),
		// 优化并压缩 css 资源
		new CSSMinimizerPlugin(),
		// 浏览器在请求资源时不发送用户的身份凭证
		new HtmlWebpackInjectAttributesPlugin({
			crossorigin: 'anonymous'
		})
	],
	optimization: {
		// 清除 console.log
		minimize: true,
		minimizer: [
			new TerserWebpackPlugin({
				parallel: true, // 利用多核 CPU 的优势来加快压缩速度
				terserOptions: {
					compress: {
						drop_console: true, // 去掉 console.log 内容
					}
				}
			})
		]
	}
});

module.exports = webpackConfig;
