<template>
    <headerContainer :title="projName">
        <template #menu-content>
            <!-- 根据menuStore.menuList 中的菜单信息，动态渲染 menu-content -->
            <el-menu :default-active="activeKey" :ellipsis="false" mode="horizontal" @select="handleSelect">
                <template v-for="item in menuStore.menuList">
                    <SubMenu v-if="item.subMenu && item.subMenu.length > 0" :menuItem="item"></SubMenu>
                    <el-menu-item v-else :index="item.key">{{ item.name }}</el-menu-item>
                </template>
            </el-menu>
        </template>
        <template #setting-content>
            <!-- 根据projStore.projectList 中的项目信息，动态渲染 setting-content -->
            <el-dropdown
                @command="handleCommand"
                :disabled="projectStore.projectList.length === 0"
            >
                <span class="project-list">
                    {{ projName }}
                    <el-icon class="el-icon--right" v-if="projectStore.projectList.length > 0">
                        <ArrowDown />
                    </el-icon>
                </span>
                <template #dropdown>
                    <el-dropdown-menu>
                        <el-dropdown-item v-for="item in projectStore.projectList" :key="item.key"
                            :command="item.key" :disabled="item.name === projName">
                            {{ item.name }}
                        </el-dropdown-item>
                    </el-dropdown-menu>
                </template>
            </el-dropdown>
        </template>
        <template #main-content>
            <slot name="main-content"></slot>
        </template>
    </headerContainer>
</template>

<script setup>
import { ref } from 'vue'
import { ArrowDown } from '@element-plus/icons-vue'
import headerContainer from '$widgets/header-container/header-container.vue';
import SubMenu from './complex-view/sub-menu/sub-menu.vue';

import { useProjectStore } from '$store/project.js'
import { useMenuStore } from '$store/menu.js'

const projectStore = useProjectStore()
const menuStore = useMenuStore()
const activeKey = ref('');
defineProps({
    projName: {
        type: String,
    }
})

// 处理菜单点击事件
function handleSelect(index) {
    activeKey.value = index;
}

// 处理项目切换
function handleCommand(command) {
    // TODO: 根据 command(项目key) 切换项目
    console.log('切换项目:', command);
}



</script>

<style lang="less" scoped>
.project-list {
    cursor: pointer;
    margin-right: 20px;
    color:var(--el-color-primary);
    display: flex;
    align-items: center;
    outline: none;
}
:deep(.el-menu--horizontal.el-menu) {
    border-bottom: 0;
    height: 59px;
}
</style>