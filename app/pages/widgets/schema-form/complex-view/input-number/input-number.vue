<template>
    <el-row type="flex" align="middle" class="form-item">
        <!-- label -->
        <el-row class="item-label" justify="end">
            <el-row v-if="schema.option?.required" type="flex" class="required">*</el-row>
            {{ schema.label }}
        </el-row>

        <!-- value -->
        <el-row class="item-value">
            <el-input-number
                v-model="dtoValue" 
                v-bind="schema.option"
                :controls="false"
                :placeholder="placeholder"
                class="component" 
                :class="validTips ? 'valid-border' : ''" 
                @focus="onFocus"
                @blur="onBlur">
            </el-input-number>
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

const name = ref('inputNumber');
const dtoValue = ref();
const validTips = ref(null);
const placeholder = ref('');

const initData = () => {
    dtoValue.value = model.value ?? schema.value.option?.default ?? '';
    validTips.value = null;

    const {minimum, maximum } = schema.value;
    const ruleList = [];
    if (schema.value.option?.placeholder) {
        ruleList.push(schema.value.option.placeholder);
    }
    if (minimum !== undefined) {
        ruleList.push(`最小值为 ${minimum}`);
    }
    if (maximum !== undefined) {
        ruleList.push(`最大值为 ${maximum}`);
    }
    placeholder.value = ruleList.join('|');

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
    const { type } = schema.value;
    // 检验是否必填
    if (schema.value.option?.required && !dtoValue.value) {
        validTips.value = '不能为空';
        return false;
    }
    // ajv检验schema
    if (dtoValue.value) {
        const validate = ajv.compile(schema.value);
        const valid = validate(dtoValue.value);
        if (!valid && validate.errors && validate.errors[0]) {
            const { keyword, params } = validate.errors[0];
            if (keyword === 'type') {
                validTips.value = `类型必须为 ${type}`;
            } else if (keyword === 'minimum') {
                validTips.value = `最小值应为 ${params.limit}`;
            } else if (keyword === 'maximum') {
                validTips.value = `最大值应为 ${params.limit}`;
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
// 获得焦点时，清空错误信息
const onFocus = () => {
    validTips.value = null;
}
// 失去焦点时，检验是否符合规则
const onBlur = () => {
    validate();
}

defineExpose({
    name,
    validate,
    getValue,
})


</script>

<style lang="less">
:deep(.el-input-number .el-input-inner) {
   text-align: left;
}
:deep(.el-input-number.is-center .el-input__inner) {
   align-items: flex-start;
}
</style>
