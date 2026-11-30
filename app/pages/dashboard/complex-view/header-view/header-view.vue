<template>
    <header-container :title="projName">
        <template #menu-content>
            <!-- 根据menuStore.menuList 中的菜单信息，动态渲染 menu-content -->
            <el-menu :default-active="activeKey" :ellipsis="false" mode="horizontal" @select="handleSelect">
                <template v-for="item in menuStore.menuList">
                    <sub-menu v-if="item.subMenu && item.subMenu.length > 0" :menu-item="item"></sub-menu>
                    <el-menu-item v-else :index="item.key">{{ item.name }}</el-menu-item>
                </template>
            </el-menu>
        </template>
        <template #setting-content>
            <!-- 根据projStore.projectList 中的项目信息，动态渲染 setting-content -->
            <el-dropdown @command="handleCommand" :disabled="projectStore.projectList.length === 0">
                <span class="project-list">
                    {{ projName }}
                    <el-icon class="el-icon--right" v-if="projectStore.projectList.length > 0">
                        <ArrowDown />
                    </el-icon>
                </span>
                <template #dropdown>
                    <el-dropdown-menu>
                        <el-dropdown-item v-for="item in projectStore.projectList" :key="item.key" :command="item.key"
                            :disabled="item.name === projName">
                            {{ item.name }}
                        </el-dropdown-item>
                    </el-dropdown-menu>
                </template>
            </el-dropdown>
        </template>
        <template #main-content>
            <slot name="main-content"></slot>
        </template>
    </header-container>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue';
import { ArrowDown } from '@element-plus/icons-vue';
import HeaderContainer from '$widgets/header-container/header-container.vue';
import SubMenu from './complex-view/sub-menu/sub-menu.vue';

import { useRoute } from 'vue-router';
import { useProjectStore } from '$store/project.js'
import { useMenuStore } from '$store/menu.js'

const route = useRoute();
const projectStore = useProjectStore()
const menuStore = useMenuStore()
const activeKey = ref('');
const emit = defineEmits(['menu-select']);

//安全性检查：根据路由参数和菜单列表，设置 activeKey 为当前选中的菜单 key
const setActiveKey = function () {
    const menuItem = menuStore.findMenuItem({
        key: 'key',
        value: route.query.key,
    })
    activeKey.value = menuItem?.key || '';
}
watch(() => route.query.key, () => {
    setActiveKey();
});
watch(() => menuStore.menuList, () => {
    setActiveKey();
}, { deep: true });
onMounted(() => {
    setActiveKey();
});

defineProps({
    projName: {
        type: String,
    }
})
// 处理菜单点击事件
const handleSelect = function (menuKey) {
    const menuItem = menuStore.findMenuItem({
        key: 'key',
        value: menuKey,
    })
    emit('menu-select', menuItem);
}

// 处理项目切换
const handleCommand = function (event) {
    const prijectItem = projectStore.projectList.find(item => item.key === event);
    if (!prijectItem || !prijectItem.homePage) {
        return;
    }
    const { origin, pathname } = window.location;
    window.location.replace(`${origin}${pathname}#${prijectItem.homePage}`);
    window.location.reload();
}


</script>

<style lang="less" scoped>
.project-list {
    cursor: pointer;
    margin-right: 20px;
    color: var(--el-color-primary);
    display: flex;
    align-items: center;
    outline: none;
}

:deep(.el-menu--horizontal.el-menu) {
    border-bottom: 0;
    height: 59px;
}
</style>