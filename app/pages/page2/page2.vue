<template>
    <div>
        <h1>page2</h1>
        <input v-model="content" type="text">
        <div>{{ content }}</div>
    </div>
</template>
<script setup>
import { ref } from 'vue';
const content = ref('');

console.log("page2 content:", content.value);

</script>

<style lang="less" scoped>
h1 {
    color: blue;
}
</style>
