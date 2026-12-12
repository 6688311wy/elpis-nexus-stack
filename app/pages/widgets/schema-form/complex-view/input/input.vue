<template>
    <el-row type="flex" align="middle" class="form-item">
        <!-- label -->
        <el-row class="item-label" justify="end">
            <el-row v-if="schema.option?.required" type="flex" class="required">*</el-row>
            {{ schema.label }}
        </el-row>

        <!-- value -->
        <el-row class="item-value">
            <el-input 
                v-model="dtoValue" 
                v-bind="schema.option" 
                class="component" 
                :placeholder="placeholder"
                :class="validTips ? 'valid-border' : ''" 
                @focus="onFocus"
                @blur="onBlur">
            </el-input>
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
    model: String, //用于获取当前的值
})
const { schemaKey, schema } = toRefs(props); //用于获取当前的值

const { model } = toRefs(props); //用于获取当前的值

const name = ref('input');
const dtoValue = ref();
const validTips = ref(null);
const placeholder = ref('');

const initData = () => {
    dtoValue.value = model.value ?? schema.value.option?.default ?? '';
    validTips.value = null;

    const { minlength, maxlength, pattern } = schema.value;
    const ruleList = [];
    if (schema.value.option?.placeholder) {
        ruleList.push(schema.value.option.placeholder);
    }
    if (minlength) {
        ruleList.push(`最小长度为 ${minlength}`);
    }
    if (maxlength) {
        ruleList.push(`最大长度为 ${maxlength}`);
    }
    if (pattern) {
        ruleList.push('格式不正确');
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
            } else if (keyword === 'maxlength') {
                validTips.value = `最大长度为 ${params.limit}`;
            } else if (keyword === 'minlength') {
                validTips.value = `最小长度为 ${params.limit}`;
            } else if (keyword === 'pattern') {
                validTips.value = '格式不正确';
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
.schema-form {
    .el-input {
        width: 100%;
    }
}
</style>
