<template>
    <div>
        <h1>page1</h1>
        <el-input v-model="content" type="text" style="width: 300px;"></el-input>
        <el-table :data="tableData" style="width: 100%">
            <el-table-column prop="name" label="姓名" width="180"></el-table-column>
            <el-table-column prop="desc" label="描述"></el-table-column>
        </el-table>
        <div>{{ content }}</div>
    </div>
</template>
<script setup>
import { ref,onMounted } from 'vue';
import $curl from '$common/curl';
const content = ref('');
const tableData = ref([]);
onMounted(()=>{
    getData();
});

async function getData(){
    const res = await $curl({
        url:'/api/project/list',
        method:'get',
        query:{
            proj_key:'test_key',
        }
    });
    tableData.value = res.data;
}


console.log("page1 init");

</script>

<style lang="less" scoped>
h1 {
    color: red;
}
</style>
