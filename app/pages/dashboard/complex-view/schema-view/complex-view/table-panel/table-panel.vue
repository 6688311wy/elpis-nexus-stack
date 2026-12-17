<template>
    <el-card class="table-panel">
        <!-- operation Panel -->
        <el-row v-if="tableConfig?.headerButtons?.length > 0" justify="end" class="operation-panel">
            <el-button v-for="item in tableConfig?.headerButtons" :key="item.eventKey" v-bind="item"
                @click="operationHandler({ btnConfig: item })">
                {{ item.label }}
            </el-button>
        </el-row>
        <!-- schema-table (组件 widget) -->
        <schema-table ref="schemaTableRef" :schema="tableSchema" :api="api" :apiParmas="apiParmas"
            :buttons="tableConfig?.rowButtons ?? []" @operate="operationHandler">
        </schema-table>
    </el-card>
</template>
<script setup>
import { ref, inject } from 'vue';
import { ElMessageBox, ElNotification } from 'element-plus';
import $curl from '$elpisCommon/curl.js';
import SchemaTable from '$elpisWidgets/schema-table/schema-table.vue';
const emit = defineEmits(['operate']);

const {
    api,
    apiParmas,
    tableSchema,
    tableConfig,
} = inject('schemaViewData')

const schemaTableRef = ref(null);
const EventHandlerMap = {
    remove: removeData,
}
const operationHandler = ({ btnConfig, rowData }) => {
    console.log('新增', );
    const { eventKey } = btnConfig;
    // 解释一下：根据eventKey调用对应的EventHandler函数，如果不存在则触发operate事件
    if (EventHandlerMap[eventKey]) {
        EventHandlerMap[eventKey]({ btnConfig, rowData });
    } else {
        emit('operate', { btnConfig, rowData });
    }
}

function removeData({ btnConfig, rowData }) {
    const { eventOption } = btnConfig;
    //判断没有btnConfig.params参数，则return
    if (!eventOption?.params) {
        return;
    }
    const { params } = eventOption;
    const removeKey = Object.keys(params)[0];//删除的行数据的key值
    let removeValue;
    const removeValueList = params[removeKey].split('::'); //删除的行数据的key值，可能为 schema:tableKey 格式
    if (removeValueList[0] === 'schema' && removeValueList[1]) { //如果为 schema:tableKey 格式，则从table中找相应的字段
        removeValue = rowData[removeValueList[1]];
    }

    ElMessageBox.confirm(
        `确认删除 ${removeKey} 为：${removeValue} 数据？`,
        'Warning',
        {
            confirmButtonText: '确认',
            cancelButtonText: '取消',
            type: 'warning'
        }
    ).then(async () => {
        schemaTableRef.value.showLoading();
        const res = await $curl({
            method: 'delete',
            url: api.value,
            data: {
                [removeKey]: removeValue
            },
            errorMessage: '删除失败'
        });
        schemaTableRef.value.hideLoading();

        if (!res || !res.success || !res.data) {
            return;
        }

        ElNotification({
            title: '删除成功',
            message: '删除成功',
            type: 'success'
        });

        await initTableData(); //重新加载表格数据，刷新表格显示回到第一页
    });
}

const initTableData = async () => {
    await schemaTableRef.value.initData();
}

const loadTableData = async () => {
    await schemaTableRef.value.loadTableData();
}

defineExpose({
    loadTableData
})

</script>
<style lang="less" scoped>
.table-panel {
    flex: 1;
    margin: 10px;

    .operation-panel {
        margin-bottom: 10px;
    }
}

:deep(.el-card__body) {
    height: 98%;
    display: flex;
    flex-direction: column;
}
</style>