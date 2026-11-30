<template>
    <el-row class="schema-view">
        <search-panel></search-panel>
        <table-panel></table-panel>
    </el-row>
</template>

<script setup>
import SearchPanel from './complex-view/search-panel/search-panel.vue';
import tablePanel from './complex-view/table-panel/table-panel.vue';
import { useSchema } from './hook/schema.js';

const { api } = useSchema();

setTimeout(() => {
    console.log(api.value);
}, 1000);


</script>

<style lang="less" scoped>
.schema-view {
    display: flex;
    flex-direction: column;
    width: 100%;
    height: 100%;
}
</style>
