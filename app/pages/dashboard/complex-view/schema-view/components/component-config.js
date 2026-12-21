// schemaConfig.componentConfig 的 key 与动态组件的映射关系
// 例如：export default { chart: { component: Chart } }
import CreateForm from './create-form/create-form.vue';
import EditForm from './edit-form/edit-form.vue';
import DetailPanel from './detail-panel/detail-panel.vue';

// 业务拓展component配置
import BusinessComponentConfig from '$businessComponentConfig';


const ComponentConfig = {
    createForm: {
        component: CreateForm
    },
    editForm: {
        component: EditForm
    },
    detailPanel: {
        component: DetailPanel
    }
}
export default {
    ...ComponentConfig,
    ...BusinessComponentConfig
}