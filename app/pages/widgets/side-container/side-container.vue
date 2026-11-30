<template>
    <el-container class="side-content">
        <el-aside class="aside">
            <slot name="menu-content"></slot>
        </el-aside>
        <el-main class="main">
            <slot name="main-content"></slot>
        </el-main>
    </el-container>
</template>

<script setup>
</script>

<style lang="less" scoped>
.side-content {
    height: 100%;
    .aside {
        width: 200px;
        border-right: 1px solid #E8E8E8;
    }
    .main {
        overflow: scroll;
    }
}
:deep(.el-menu){
    border-right: 0;
}
</style>
