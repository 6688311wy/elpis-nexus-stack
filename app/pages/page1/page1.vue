<template>
    <div>
        <h1>page1</h1>
        <input v-model="content" type="text">
        <div>{{ content }}</div>
    </div>
</template>
<script setup>
import { ref } from 'vue';
const content = ref('');

console.log("page1 init");

</script>

<style lang="less" scoped>
h1 {
    color: red;
}
</style>
