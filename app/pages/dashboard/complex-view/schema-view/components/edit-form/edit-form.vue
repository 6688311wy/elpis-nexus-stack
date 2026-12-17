<template>
    <el-drawer v-model="isShow" direction="rtl" :destroy-on-close="true" :size="550">
        <template #header>
            <h3>{{ title }}</h3>
        </template>
        <template #default>
            <schema-form ref="schemaFormRef" v-loading="loading" :model="dtoModel" :schema="components[name]?.schema"> </schema-form>
        </template>
        <template #footer>
            <el-button type="primary" @click="save">{{ saveBtnText }}</el-button>
        </template>
    </el-drawer>
</template>

<script setup>
//接收什么属性 props
//返回什么事件 emit
//暴露什么方法 defineExpose(function)
import { ElNotification } from 'element-plus';
import $curl from '$elpisCommon/curl.js';
import { ref, inject } from 'vue';
import schemaForm from '$elpisWidgets/schema-form/schema-form.vue';

const { api, components } = inject('schemaViewData');
const emit = defineEmits(['command']);

const name = ref('editForm');
const isShow = ref(false);
const loading = ref(false);
const title = ref('');
const saveBtnText = ref('');
const schemaFormRef = ref(null);
const mainKey = ref('');
const mainValue = ref();
const dtoModel = ref({});


const show = (rowData) => {
    const { config } = components.value[name.value];
    title.value = config.title;
    saveBtnText.value = config.saveBtnText;
    mainKey.value = config.mainKey;
    mainValue.value = rowData[config.mainKey];
    dtoModel.value = {};
    isShow.value = true;

    fetchFormData();
}

const fetchFormData = async () => {
    if (loading.value) { return; }
    loading.value = true;
    const res = await $curl({
        method: 'get',
        url: api.value,
        query: {
            [mainKey.value]: mainValue.value,
        }
    })
    loading.value = false;
    if (!res || !res.success || !res.data) {
        return;
    }
    dtoModel.value = res.data;
}

const close = () => {
    isShow.value = false;
}

const save = async () => {
    if (loading.value) { return; }
    //校验表单是否符合规则
    if (!schemaFormRef.value.validate()) {
        return;
    }
    loading.value = true;
    const data = schemaFormRef.value.getValue();
    const res = await $curl({
        method: 'put',
        url: api.value,
        data: {
            [mainKey.value]: mainValue.value,
            ...data,
        }
    })
    loading.value = false;
    if (!res || !res.success) {
        return;
    }
    ElNotification.success({
        title: '修改成功',
        message: '修改成功',
        type: 'success',
    })
    emit('command', {
        event:'loadTableData',
    });
    close();
}

defineExpose({
    name,
    show
})
</script>

<style lang="less" scoped>
</style>