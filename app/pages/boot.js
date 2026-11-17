import { createApp } from 'vue';
// 引入elementUI组件库
import elementUI from 'element-plus';
import 'element-plus/theme-chalk/index.css'; // 引入elementUI组件库的样式
import pinia from '$store'; // 引入 pinia 状态管理库
import './asserts/custom.css'; // 引入自定义样式文件
import 'element-plus/theme-chalk/dark/css-vars.css' // 引入elementUI组件库的暗黑主题样式

import { createRouter, createWebHashHistory } from 'vue-router';
/**
 * vue 页面主入口，用于启动vue
 * @params pageComponent vue 入口组件,这个页面的目的：vue初始化文件整合在这里，在这个文件启动vue应用
 * 
 * @params routes 页面路由配置
 * @params libs 需要引入的库，例如：echarts, map, editor 等库
 */
export default (pageComponent, { routes, libs } = {}) => {
    const app = createApp(pageComponent);
    // 应用elementUI组件库
    app.use(elementUI);

    // 引入 pinia 状态管理库
    app.use(pinia);

    // 引入第三方包
    if (libs && libs.length > 0) {
        for (let i = 0; i < libs.length; ++i) { //for循环渲染性能好一些，用户无感知foreach
            const lib = libs[i];
            app.use(lib);
        }
    }

    // 页面路由
    if (routes && routes.length > 0) {
        const router = createRouter({
            history: createWebHashHistory(), //采用哈希模式，不部署到服务器时，需要在地址栏添加#号
            routes
        });
        app.use(router);
        router.isReady().then(() => { // 等待路由加载完成后再挂载应用
            app.mount('#root');
        });
    } else {
        app.mount('#root');
    }
}
