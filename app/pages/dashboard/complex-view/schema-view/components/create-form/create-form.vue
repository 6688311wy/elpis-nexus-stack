<template>
    <el-drawer
    v-model="isShow"
    direction="rtl"
    :destroy-on-close="true"
    :size="500"
    ></el-drawer>
</template>

<script setup>
//接收什么属性 props
//释放什么事件 emit
// 提供什么方法 defineExpose(function)
import { ref, inject } from 'vue';

// 接受的参数
const component = inject('schemaViewData');
const name = ref('createForm');
const isShow = ref(false);

const show = (rowData)=>{
    isShow.value = true;
    console.log(rowData);
}




defineExpose({
    name,
    show
})
</script>

<style lang="less" scoped>

</style>
