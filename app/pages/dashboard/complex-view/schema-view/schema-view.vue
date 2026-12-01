<template>
    <el-row class="schema-view">
        <search-panel></search-panel>
        <table-panel></table-panel>
    </el-row>
</template>

<script setup>
import { provide } from 'vue';
import SearchPanel from './complex-view/search-panel/search-panel.vue';
import tablePanel from './complex-view/table-panel/table-panel.vue';
import { useSchema } from './hook/schema.js';

const { api, tableSchema, tableConfig } = useSchema();
//provide：用于在上层组件中提供数据。inject：用于在下层组件中接收 provide 提供的数据。
provide('schemaViewData', { 
    api,
    tableSchema,
    tableConfig,
})
</script>

<style lang="less" scoped>
.schema-view {
    display: flex;
    flex-direction: column;
    width: 100%;
    height: 100%;
}
</style>
