<template>
    <el-form v-if="schema && schema.properties" :inline="true" class="schema-search-bar">
        <!-- 动态组件 -->
        <el-form-item
            v-for="(schemaItem, key) in schema.properties"
            :key="key"
            :label="schemaItem.label">
        <!-- 展示子组件 -->
        <component
            :ref="handleSearchComList"
            :is="SearchItemConfig[schemaItem.option?.comType].component"
            :schemaKey="key"
            :schema="schemaItem"
            @load="handleChildLoad"
        ></component>
        </el-form-item>

        <!-- 操作区域 -->
        <el-form-item>
            <el-button plain type="primary" @click="search" class="search-btn">查询</el-button>
            <el-button plain type="primary" @click="reset" class="reset-btn">重置</el-button>
        </el-form-item>

    </el-form>
</template>
<script setup>
import { ref, toRefs, watch } from 'vue';
import SearchItemConfig from './search-item-config.js';

const props = defineProps({
    schema: Object,
})
const { schema } = toRefs(props);
const emit = defineEmits(['load', 'search', 'reset']);

// 切换 schema（换菜单/项目）时清空子组件引用列表与计数，避免脏数据
watch(schema, () => {
    searchComList.value = [];
    childComLoadedCount = 0;
}, { deep: true });

const searchComList = ref([]);
const handleSearchComList = (comRef) => {
    searchComList.value.push(comRef);
}

const getValue = () => {
    let dtoObj = {};
    searchComList.value.forEach(component => {
        dtoObj = {
            ...dtoObj,
            ...component?.getValue()
        }
    })
    return dtoObj;
}

let childComLoadedCount = 0;
const handleChildLoad = () => {
    childComLoadedCount++;
    if (childComLoadedCount >= Object.keys(schema?.value?.properties || {}).length) {
        emit('load', getValue());
    }
}

const search = () => {
    emit('search', getValue());
}
const reset = () => {
    searchComList.value.forEach(component => {
        component?.reset();
    })
    emit('reset');
}

defineExpose({
    reset,
    getValue,
})
</script>

<style lang="less" scoped>
.schema-search-bar {
    min-width: 500px;

    .select{
        width: 200px;
    }
    .dynamic-select{
        width: 200px;
    }
    
    .search-btn {
        width: 100px;
        margin-right: 10px;
    }
    .reset-btn {
        width: 100px;
        margin-right: 10px;
    }
}
</style>
