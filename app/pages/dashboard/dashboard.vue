<template>
    <el-config-provider :locale="zhCn">
        <headerView :projName="projName" @menu-select="onMenuSelect">
            <template #main-content>
                <router-view></router-view>
            </template>
        </headerView>
    </el-config-provider>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import zhCn from 'element-plus/es/locale/lang/zh-cn'; // 引入中文语言包
import headerView from './complex-view/header-view/header-view.vue';
import $curl from '$common/curl.js';
import { useRoute, useRouter } from 'vue-router';
import { useProjectStore } from '$store/project.js'
import { useMenuStore } from '$store/menu.js'

const route = useRoute();
const router = useRouter();
const projectStore = useProjectStore()
const menuStore = useMenuStore()
const projName = ref('')

onMounted(() => {
    getProjectList();
    getMenuList();
})

// 请求 /api/project/list 接口，并缓存到 project-store 中的 projectList 中。
async function getProjectList() {
    const res = await $curl({
        method: 'get',
        url: '/api/project/list',
        query: {
            // TODO:动态获取当前项目key,暂时先写死
            proj_key: route.query.proj_key,
        }
    });
    if (!res || !res.success || !res.data) {
        return;
    }
    projectStore.setProjectList(res.data); // 将接口返回的项目列表缓存到 project-store 中的 projectList 中
}
// 请求 /api/project 接口，并缓存到 menu-store 中的 menuList 中。
async function getMenuList() {
    const res = await $curl({
        method: 'get',
        url: '/api/project',
        query: {
            // TODO:动态获取当前项目key,暂时先写死
            proj_key: route.query.proj_key,
        }
    });
    if (!res || !res.success || !res.data) {
        return;
    }
    const { name, menu } = res.data;
    projName.value = name;
    menuStore.setMenuList(menu); // 将接口返回的菜单列表缓存到 menu-store 中的 menuList 中
}

// 点击菜单回调方法
const onMenuSelect = function(menuItem) {
	const { moduleType, key, customConfig } = menuItem;

	// 如果是当前页面，不处理
	if (key === route.query.key) { return; }

	const pathMap = {
		sider: '/sider',
		iframe: '/iframe',
		schema: '/schema',
		custom: customConfig?.path
	}
	router.push({
		path: pathMap[moduleType],
		query: {
			key,
			proj_key: route.query.proj_key
		}
	})
}


</script>

<style lang="less" scoped>
:deep(.el-menu--horizontal.el-menu) {
    border-bottom: 0;
    height: 59px;
}
</style>