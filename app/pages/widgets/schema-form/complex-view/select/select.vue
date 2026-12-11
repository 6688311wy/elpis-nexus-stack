<template>
    <el-row type="flex" align="middle" class="form-item">
        <!-- label -->
        <el-row class="item-label" justify="end">
            <el-row v-if="schema.option?.required" type="flex" class="required">*</el-row>
            {{ schema.label }}
        </el-row>

        <!-- value -->
        <el-row class="item-value">
            <el-select v-model="dtoValue" v-bind="schema.option" class="component"
                :class="validTips ? 'valid-border' : ''" @change="onChange">
                <el-option v-for="item in schema.option?.enumList" :key="item.value" :label="item.label"
                    :value="item.value"></el-option>
            </el-select>
        </el-row>

        <!-- 错误信息 -->
        <el-row class="valid-tips" v-if="validTips">
            {{ validTips }}
        </el-row>
    </el-row>
</template>

<script setup>
import { ref, toRefs, onMounted, watch, inject } from 'vue';
const ajv = inject('ajv');

const props = defineProps({
    schemaKey: String,
    schema: Object,
    model: Object, //用于获取当前的值
})
const { schemaKey, schema } = toRefs(props);
const { model } = toRefs(props); //用于获取当前的值

const name = ref('select');
const dtoValue = ref();
const validTips = ref(null);

const initData = () => {
    dtoValue.value = model.value ?? schema.value.option?.default ?? '';
    validTips.value = null;

}
onMounted(() => {
    initData();
})
watch([model, schema], () => {
    initData();
}, { deep: true })

// 表单检验规则
const validate = () => {
    validTips.value = null;
    // 检验是否必填
    if (schema.value.option?.required && !dtoValue.value) {
        validTips.value = '不能为空';
        return false;
    }
    // ajv检验schema
    if (dtoValue.value) {
        const dtoEnum = [];
        if (schema.value.option?.enumList) {
            dtoEnum.push(...schema.value.option.enumList.map(item => item.value));
        }
        const validate = ajv.compile({
            schema,
            ...{ enum: dtoEnum, }
        });
        const valid = validate(dtoValue.value);
        if (!valid && validate.errors && validate.errors[0]) {
            const { keyword } = validate.errors[0];
            if (keyword === 'enum') {
                validTips.value = '取值超出枚举范围';
            } else {
                validTips.value = '不符合要求';
            }
            return false;
        }
        
    }
    return true;
}

// 获取表单值
const getValue = () => {
    return dtoValue.value !== undefined ? {
        [schemaKey.value]: dtoValue.value,
    } : {}
}

// 失去焦点时，检验是否符合规则
const onChange = () => {
    validate();
}

defineExpose({
    name,
    validate,
    getValue,
})


</script>

<style lang="less">
.schema-form {
    .el-input {
        width: 100%;
    }
}
</style>
