<template>
    <el-row v-if="schema && schema.properties" class="schema-form">
        <template v-for="(itemSchema, key) in schema.properties">
            <component ref="formComList" v-show="itemSchema.option.visible !== false"
                :is="FormItemConfig[itemSchema.option?.comType]?.component" :schemaKey="key" :schema="itemSchema"
                :model="model?.[key] ?? undefined">
            </component>
        </template>
    </el-row>
</template>
<script setup>
import { ref, toRefs, provide } from 'vue';
import FormItemConfig from './form-item-config.js';
const Ajv = require('ajv');
const ajv = new Ajv();
provide('ajv', ajv);

const props = defineProps({
    // schema 配置，结构如下:
    // {
    //     type: 'object',
    //     properties: {
    //         key: {
    //             ...schema, //标准 schema 配置
    //             type: '', //字段类型
    //             label: '', //字段中文名
    //             option: {
    //                 ...eleComponentConfig, //标准 el-component-column 配置
    //                 comType: '', //控件类型 input/select/number/date...
    //                 required: false, //是否必填，默认false，true时，表示必填项
    //                 visible: true, //是否在表单中显示，默认true，false时，表示不在表单中显示
    //                 disabled: false, //是否禁用，默认false，true时，表示禁用该控件
    //                 default: '', //默认值

    //                 // comType === 'select' 时生效
    //                 enumList: [], //枚举列表

    //             }
    //         },

    //     },
    // }

    schema: Object,
    // 表单数据
    model: Object,
})

const { schema } = toRefs(props);
const formComList = ref([]);

// 表单检验规则
const validate = () => {
    return formComList.value.every(item => item.validate());
};

// 获取表单值
const getValue = () => {
    // let dtoObj = {};
    // formComList.value.forEach(item => {
    //     dtoObj = { ...dtoObj, ...item.getValue() };
    // })
    // return dtoObj;

    // 优化成reduce方法
    return formComList.value.reduce((dtoObj, item) => {
        return { ...dtoObj, ...item.getValue() };
    }, {});
}

defineExpose({
    validate,
    getValue,
})


</script>
<style lang="less">
.schema-form {
    .form-item {
        margin-bottom: 20px;
        min-width: 500px;

        .item-label {
            min-width: 100px;
            margin-right: 15px;
            text-align: right;
            font-size: 16px;
            color: #ffffff;
            word-break: break-all;

            .required {
                top: 2px;
                color: #f56c6c;
                font-size: 20px;
            }
        }

        .item-value {
            .component {
                width: 320px;
            }
            .valid-border {
                .el-input-wrapper{
                    border: 1px solid #F93F3F;
                    box-shadow: 0 0 0 0;
                }
                .el-select-wrapper{
                    border: 1px solid #F93F3F;
                    box-shadow: 0 0 0 0;
                }
            }
        }

        .valid-tips {
           margin-left: 10px;
           height: 36px;
           line-height: 36px;
           color: #F93F3F;
           font-size: 14px;
           overflow: hidden;
        }
    }
}
</style>
