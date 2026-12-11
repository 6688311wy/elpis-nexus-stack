// schemaConfig.componentConfig 的 key 与动态组件的映射关系
// 例如：export default { chart: { component: Chart } }
import CreateForm from './create-form/create-form.vue';
const componentConfig = {
    createForm: {
        component: CreateForm
    }
}
export default componentConfig;