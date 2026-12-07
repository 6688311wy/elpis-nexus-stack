<template>
    <!-- v-bind是为了透传search-bar 中相关配置 -->
    <el-date-picker v-model="dtoValue" v-bind="schema.option" type="daterange" value-format="YYYY-MM-DD"
        range-separator="至" :start-placeholder="'开始日期'" :end-placeholder="'结束日期'" class="date-range"></el-date-picker>
</template>
<script setup>
import { ref, onMounted } from 'vue';
import moment from 'moment';
const { schemaKey, schema } = defineProps({
    schemaKey: String,
    schema: Object,
})

const emit = defineEmits(['loaded']);
const dtoValue = ref([]); //初始化值,判断初始值是否存在,可以判断到是有没有参数
const getValue = () => {
    return dtoValue.value?.length == 2 ? {
        [`${schemaKey}_start`]: moment(dtoValue.value[0]).format('YYYY-MM-DD'),
        [`${schemaKey}_end`]: moment(dtoValue.value[1]).format('YYYY-MM-DD'),
    } : {};
}
onMounted(() => {
    reset();
    emit('loaded');
});

const reset = () => {
    dtoValue.value = [];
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