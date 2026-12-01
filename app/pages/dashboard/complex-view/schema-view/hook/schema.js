import { ref, watch, onMounted, nextTick } from 'vue';
import { useRoute } from 'vue-router';
import { useMenuStore } from '$store/menu.js';

export const useSchema = () => {
    const route = useRoute();
    const menuStore = useMenuStore();
    const api = ref('');
    const tableConfig = ref({});
    const tableSchema = ref({});

    // 构建数据 api\schemaConfig相关配置，输送给schemaView解释
    const buildData = () => {
        const { key, sider_key: siderKey } = route.query;
        const mItem = menuStore.findMenuItem({
            key: 'key',
            value: siderKey ?? key,
        });
        if (mItem && mItem.customConfig) {
            const { schemaConfig: sConfig } = mItem;//从mItem中提取schemaConfig属性，赋值给sConfig变量
            const configSchema = JSON.parse(JSON.stringify(sConfig.schema));
            api.value = sConfig.api ?? '';

            tableSchema.value = {};
            tableConfig.value = {};
            nextTick(() => {
                tableSchema.value = buildDtoSchema(configSchema, 'table');
                tableConfig.value = sConfig.tableConfig ?? {};
            })

        }
    }

    // 低耦合。通用构建 schema 方法(清除噪音)
    const buildDtoSchema = (_schema, comName) => {
        if (!_schema?.properties) return {};
        const dtoSchema = {
            type: 'object',
            properties: {},
        };
        // 提取优先 schema 字段信息
        for (const key in _schema.properties) {
            const props = _schema.properties[key];
            if (props[`${comName}Option`]) {
                let dtoProps = {};
                // 提取props中非option的部分，存放在dtoProps中
                for (const pKey in props) {
                    if (pKey.indexOf('option') < 0) {
                        dtoProps[pKey] = props[pKey];
                    }
                }
                // 处理comName Option 配置，合并到dtoProps中
                dtoProps = Object.assign({}, dtoProps, { option: props[`${comName}Option`] });
                dtoSchema.properties[key] = dtoProps;
            }
        }
        return dtoSchema;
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
        tableSchema,
        tableConfig,
    }
}
