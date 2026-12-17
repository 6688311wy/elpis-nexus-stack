import boot from '$elpisPages/boot.js';
import Dashboard from './dashboard.vue';

const routes = [];

// 头部菜单路由
routes.push({
    path: '/view/dashboard/iframe',
    component: () => import('./complex-view/iframe-view/iframe-view.vue'),
})
routes.push({
    path: '/view/dashboard/schema',
    component: () => import('./complex-view/schema-view/schema-view.vue'),
})
// custom 自定义路由
routes.push({
    path: '/view/dashboard/todo',
    component: () => import('./todo/todo.vue'),
})

// 侧边栏菜单路由
routes.push({
    path: '/view/dashboard/sider',
    component: () => import('./complex-view/sider-view/sider-view.vue'),
    children: [{
        path: '/view/dashboard/iframe',
        component: () => import('./complex-view/iframe-view/iframe-view.vue'),
    },
    {
        path: '/view/dashboard/schema',
        component: () => import('./complex-view/schema-view/schema-view.vue'),
    },
    // custom 自定义路由
    {
        path: '/todo',
        component: () => import('./todo/todo.vue'),
    }]
});

// 侧边栏兜底策略（健壮性兜底策略）
routes.push({
    path: '/view/dashboard/sider/:chapters+',
    component: () => import('./complex-view/sider-view/sider-view.vue'),
})

boot(Dashboard, { routes }); // 启动 Dashboard 页面（必须传入 routes，否则 vue-router 不会安装）
export default Dashboard;
