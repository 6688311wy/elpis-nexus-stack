import { ref, watch, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { useMenuStore } from '$store/menu.js';

export const useSchema = () => {
    const route = useRoute();
    const menuStore = useMenuStore();
    const api = ref('');

    // 构建数据 api\schemaConfig相关配置，输送给schemaView解释
    const buildData = () => {
        const { key, sider_key: siderKey } = route.query;
        const mItem = menuStore.findMenuItem({
            key: 'key',
            value: siderKey ?? key,
        });
        if (mItem && mItem.customConfig) {
            const { schemaConfig: sConfig } = mItem;//从mItem中提取schemaConfig属性，赋值给sConfig变量
            api.value = sConfig.api ?? '';

        }
    }

    onMounted(() => {
        buildData();
    })

    watch([
        () => route.query.key,
        () => route.query.sider_key,
        () => menuStore.menuList,
    ], () => {
        buildData();
    }, { deep: true })

    return {
        api,
    }
}
