<template>
    <el-config-provider :locale="zhCn">
        <headerView :projName="projName"></headerView>
    </el-config-provider>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import zhCn from 'element-plus/es/locale/lang/zh-cn'; // 引入中文语言包
import headerView from './complex-view/header-view/header-view.vue';
import $curl from '$common/curl.js';
import { useProjectStore } from '$store/project.js'
import { useMenuStore } from '$store/menu.js'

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
            proj_key: 'pdd',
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
            proj_key: 'pdd',
        }
    });
    if (!res || !res.success || !res.data) {
        return;
    }
    const { name, menu } = res.data;
    projName.value = name;
    menuStore.setMenuList(menu); // 将接口返回的菜单列表缓存到 menu-store 中的 menuList 中
}


</script>

<style lang="less" scoped>
:deep(.el-menu--horizontal.el-menu) {
    border-bottom: 0;
    height: 59px;
}
</style>