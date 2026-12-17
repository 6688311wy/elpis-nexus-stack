<template>
    <sider-container>
        <template #menu-content>
            <el-menu :default-active="activeKey" :ellipsis="false" @select="onMenuSelect">
                <template v-for="item in menuList">
                    <!-- group -->
                    <sub-menu v-if="item.subMenu && item.subMenu.length > 0" :key="item.key"
                        :menu-item="item"></sub-menu>
                    <el-menu-item v-else :key="item.key" :index="item.key">
                        {{ item.name }}
                    </el-menu-item>
                    <!-- module -->
                </template>
            </el-menu>
        </template>
        <template #main-content>
            <router-view></router-view>
        </template>
    </sider-container>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue';
import SiderContainer from '$elpisWidgets/side-container/side-container.vue';
import SubMenu from './complex-view/sub-menu/sub-menu.vue';
import { useRoute, useRouter } from 'vue-router';
import { useMenuStore } from '$elpisStore/menu.js';

const route = useRoute();
const router = useRouter();
const menuStore = useMenuStore();

const activeKey = ref('');
const setActiveKey = (key) => {
    let siderMenuItem = menuStore.findMenuItem({
        key: 'key',
        value: route.query.sider_key,
    })
    //如果首次加载 sider-view,用户未选中左侧菜单,则默认选中第一个
    if (!siderMenuItem) {
        const hMenuItem = menuStore.findMenuItem({
            key: 'key',
            value: route.query.key,
        })
        if (hMenuItem && hMenuItem.siderConfig && hMenuItem.siderConfig.menu) {
            const siderMenuList = hMenuItem.siderConfig.menu; //找出左侧菜单的第一项
            siderMenuItem = menuStore.findFirstMenuItem(siderMenuList);
            if (siderMenuItem) {
                //TODO:处理选中菜单逻辑
                handleMenuSelect(siderMenuItem.key);
            }
        }
    }


    activeKey.value = siderMenuItem?.key || '';
}
const menuList = ref([]);
const setMenuList = (list) => {
    const menuItem = menuStore.findMenuItem({
        key: 'key',
        value: route.query.key,
    })
    if (menuItem && menuItem.siderConfig && menuItem.siderConfig.menu) {
        menuList.value = menuItem.siderConfig.menu;
    }
}

watch(() => route.query.key, () => {
    setActiveKey();
    setMenuList();
});
watch(() => menuStore.menuList, () => {
    setActiveKey();
    setMenuList();
});

onMounted(() => {
    setActiveKey();
    setMenuList();
})

const handleMenuSelect = (menuKey) => {
    //TODO:处理选中菜单逻辑
    const menuItem = menuStore.findMenuItem({
        key: 'key',
        value: menuKey,
    })
    const { moduleType, key, customConfig } = menuItem;
    if (key === route.query.sider_key) { return; }
    const pathMap = {
        iframe: '/iframe',
        schema: '/schema',
        custom: customConfig?.path,
    }
    router.push({
        path: `/view/dashboard/sider${pathMap[moduleType]}`,
        query: {
            key: route.query.key,
            sider_key: key,
            proj_key: route.query.proj_key,
        }
    })
}
//用户点击菜单事件
const onMenuSelect = (menuKey) => {
    handleMenuSelect(menuKey);
}

</script>

<style lang="less" scoped></style>
