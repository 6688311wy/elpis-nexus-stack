<template>
    <div class="schema-table">
        <!-- schema-table (组件 widget) -->
        <el-table class="table">
            <el-table v-if="schema && schema.properties" v-loading="loading" :data="tableData" class="table">
                <!-- 表格列 -->
                <template v-for="(schemaItem, key) in schema.properties">
                    <el-table-column v-if="schemaItem.option.visible !== false" :key="key" :prop="key"
                        :label="schemaItem.label" v-bind="schemaItem.option">
                    </el-table-column>
                </template>
                <!-- 自定义操作列 -->
                <el-table-column v-if="buttons?.length > 0" label="操作" :width="operationWidth" fixed="right">
                    <template #default="scope">
                        <el-button v-for="(item, index) in buttons" :key="index" v-bind="item" link
                            @click="operationHandler({ btnConfig: item, rowData: scope.row })">
                            {{ item.label }}
                        </el-button>
                    </template>
                </el-table-column>
            </el-table>
        </el-table>
        <!-- 分页 -->
        <el-row class="pagination">
            <el-pagination :current-page.sync="currentPage" :page-size.sync="pageSize" :page-sizes="[10, 20, 30, 40]"
                :total="total" layout="total, sizes, prev, pager, next, jumper" @current-change="OnCurrentPageChange"
                @size-change="OnPageSizeChange">
            </el-pagination>
        </el-row>
    </div>
</template>
<script setup>
import { ref, toRefs, onMounted, computed, watch, nextTick } from 'vue';
import $curl from '$common/curl.js';
const props = defineProps({
    /**
     * schema表格配置信息,接口如下：
     * { 
        type: 'object',
        properties: {
                    key: {
                        ...schema, //标准 schema 配置
                        type: '', //字段类型
                        label: '', //字段中文名
                        //字段在table中的相关配置
                        option:{
                                ...elTableColumnConfig, //标准 el-table-column 配置
                                visible: true, //是否在表格中显示，默认true,false或不配置时，表示不在表单中显示
                        }
                    },
                }
        }
     */
    schema: Object,
    /** 表格数据源api */
    api: String,
    /**
     * buttons操作按钮相关配置，结构如下：
     * {
     *     label: '', //按钮中文名
     *     eventKey: '', //按钮事件名
     *     eventOption: {}, //按钮事件具体配置
     *     ...elButtonConfig, //标准 el-button 配置
     * }
     */

    buttons: Array,
});
const { schema, api, buttons } = toRefs(props);
const loading = ref(false);
const tableData = ref([]);
const currentPage = ref(1);
const pageSize = ref(50);
const total = ref(0);
const emit = defineEmits(['operate']); // 操作事件触发


// 计算操作列宽度，根据按钮中文数量动态调整宽度
const operationWidth = computed(() => {
    return buttons?.value?.length > 0 ? buttons.value.reduce((pre, cur) => {
        return pre + (cur.label.length * 18);
    }, 50) : 50;
});

onMounted(() => {
    initData();
})

watch([schema, api], () => {
    initData();
}, { deep: true })

const initData = () => {
    currentPage.value = 1;
    pageSize.value = 50;
    nextTick(async () => {
        await loadTableData();
    })
}

// 使用节流的方式，防止重复请求
let timerId = null;
const loadTableData = async () => {
    clearTimeout(timerId);
    timerId = setTimeout(async () => {
        await fetchTableData();
        timerId = null; // 重置定时器，防止重复请求
    }, 100);
}

const fetchTableData = async () => {
    if (!api.value) { return }
    // if (loading.value) { return; } //请求没回来不能重复发请求。防止重复请求
    showLoading();
    // 请求table数据
    const res = await $curl({
        method: 'get',
        url: `${api.value}/list`,
        query: {
            page: currentPage.value,
            size: pageSize.value,
        }
    })
    hideLoading();
    if (!res || !res.success || !Array.isArray(res.data)) {
        tableData.value = [];
        total.value = 0;
        return;
    }
    tableData.value = buildTableData(res.data);
    total.value = res.metaData?.total ?? res.data.length;
}

// 格式化返回数据
const buildTableData = (listData) => {
    if (!schema.value?.properties) {
        return listData;
    }
    return listData.map(rowData => {
        for (const dKey in rowData) {
            const schemaItem = schema.value.properties[dKey];
            // 处理toFixed
            if (schemaItem?.option?.toFixed) {
                rowData[dKey] = rowData[dKey].toFixed && rowData[dKey].toFixed(schemaItem.option.toFixed);
            }
        }
        return rowData;
    })
}

const showLoading = () => {
    loading.value = true;
}
const hideLoading = () => {
    loading.value = false;
}

const operationHandler = ({ btnConfig, rowData }) => {
    emit('operate', { btnConfig, rowData });
}

// 分页相关
const OnCurrentPageChange = async(val) => {
    currentPage.value = val;
    await loadTableData();
}
const OnPageSizeChange = async(val) => {
    pageSize.value = val;
    await loadTableData();
}

// 暴露方法
defineExpose({
    initData,
    loadTableData,
    showLoading,
    hideLoading,
})

/**
// api接口说明
api = "/api/user";
GET '/api/user'; //获取单个用户信息
POST '/api/user'; //新增用户
PUT '/api/user'; //更新用户
DELETE '/api/user'; //删除用户
GET '/api/user/list'; //获取所有用户列表
*/
</script>
<style lang="less" scoped>
.schema-table {
    display: flex;
    flex: 1;
    flex-direction: column;
    overflow: auto;
    width: 100%;
    height: 100%;

    .table {
        flex: 1;
        margin: 10px;
    }

    .pagination {
        margin: 10px 0;
        text-align: right;
    }
}
</style>