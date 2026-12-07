<template>
    <!-- v-bind是为了透传search-bar 中相关配置 -->
    <el-select v-model="dtoValue" v-bind="schema.option" :placeholder="schema.option?.placeholder ?? '全部'" class="select">
        <el-option v-for="item in schema.option?.enumList" :key="item.value" :label="item.label"
            :value="item.value"></el-option>
    </el-select>
</template>
<script setup>
import { ref, onMounted } from 'vue';
const { schemaKey, schema } = defineProps({
    schemaKey: String,
    schema: Object,
})

const emit = defineEmits(['loaded']);
const dtoValue = ref(); //初始化值,判断初始值是否存在,可以判断到是有没有参数
const getValue = () => {
    const value = dtoValue.value;
    return value !== undefined && value !== null && value !== '' ? {
        [schemaKey]: value
    } : {};
}
onMounted(() => {
    reset();
    emit('loaded');
});

const reset = () => {
    dtoValue.value = schema?.option?.default ?? schema.option?.enumList?.[0]?.value;
}
defineExpose({
    getValue,
    reset
})
</script>
<style lang="less" scoped>
.el-input__inner {
    width: 100%;
}
</style>