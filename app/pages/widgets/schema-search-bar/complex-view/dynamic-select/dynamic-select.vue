<template>
    <!-- v-bind是为了透传search-bar 中相关配置 -->
    <el-select v-model="dtoValue" v-bind="schema.option" placeholder="全部" class="dynamic-select">
        <el-option v-for="item in enumList" :key="item.value" :label="item.label" :value="item.value"></el-option>
    </el-select>
</template>
<script setup>
import { ref, onMounted } from 'vue';
import $curl from '$elpisCommon/curl.js';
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

const reset = () => {
    dtoValue.value = schema?.option?.default ?? enumList.value[0]?.value;
    console.log(dtoValue.value);
}

const enumList = ref([]);
const fetchEnumList = async () => {
    const res = await $curl({
        method: 'get',
        url: schema.option?.api,
        data: {}
    });
    if (res?.data?.length > 0) {
        enumList.value.push(...res?.data || []);
    }
}

onMounted(async() => {
    await fetchEnumList();
    reset();
    emit('loaded');
});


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