/**
*DSL模板配置
*重点总结：一个DSL模板可以建立多个领域模型，不同模型可以生成多个项目，多个项目是配合解析引擎（或结合内容）生成多个可用系统
*model文件夹：用来配置DSL模板的结构，model.js文件可以分为多个模型系统（电商、教育系统），project继承model.js文件的配置
 */
{
    mode: 'dashboard', //模板类型，不同模板类型对不一样的模板数据结构
        name: '',//模板名称
            desc: '',//模板描述
                icon: '',//模板图标路径
                    homePage: '',//模板首页(项目配置)

                        // 头部菜单
                        menu: [{
                            key: '', //菜单的唯一描述
                            name: '', //菜单的名称
                            menuType: '', //枚举值：group/module

                            // 当menuType为group时，submenu为子菜单
                            subMenu: [{
                                //可递归menuItem
                            }, ...],

                            // moduleType为module时，moduleType为模块类型
                            moduleType: '', //枚举值：sider/iframe/custom/schema

                            // 当moduleType == sider时
                            siderConfig: {
                                menu: [{
                                    //可递归menuItem(除 moduleType === sider 外的其他属性)
                                }, ...],
                            }, //sider的配置信息

                            // 当moduleType == iframe时
                            iframeConfig: {
                                path: '', //iframe的路径
                            }, //iframe的配置信息

                            // 当moduleType == custom时
                            customConfig: {
                                path: '', //自定义模块的路径
                            }, //自定义模块的配置信息

                            // 当moduleType == schema时
                            schemaConfig: {
                                api: '', //数据源API（遵循 restful 规范）
                                schema: { //板块数据结构
                                    type: 'object',
                                    properties: {
                                        key: {
                                            ...schema, //标准 schema 配置
                                            type: '', //字段类型
                                            label: '', //字段中文名
                                            //字段在table中的相关配置
                                            tableOption: {
                                                ...elTableColumnConfig, //标准 el-table-column 配置
                                                toFixed: 2, //保留小数位数，默认2
                                                visible: true, //是否在表格中显示，默认true,false时，表示不在表格中显示
                                            },
                                            //字段在 search-bar 中相关配置
                                            searchOption: {
                                                ...eleComponentConfig, //标准 el-component-column 配置
                                                comType: '', //配置组件类型 input/select/number/date...
                                                default: '', //默认值

                                                // comType === 'select' 时，需要配置 enumList
                                                enumList: [], //下拉可选项

                                                // comType === 'dynamicSelect' 时，
                                                api: '',
                                            },
                                            // 字段在不同动态 component 中相关配置,前缀对应 componentConfig 中的键值
                                            // 如：componentConfig.createForm, 这里对应createFormOption，字段在createForm 中相关配置
                                            createFormOption: {
                                                ...eleComponentConfig, //标准 el-component-column 配置
                                                comType: '', //控件类型 input/select/number/date...
                                                visible: true, //是否在表单中显示，默认true，false时，表示不在表单中显示
                                                disabled: false, //是否禁用，默认false，true时，表示禁用该控件
                                                default: '', //默认值

                                                // comType === 'select' 时，需要配置 enumList
                                                enumList: [], //枚举列表
                                            },

                                            // 字段在编辑表单中相关配置
                                            editFormOption: {
                                                ...eleComponentConfig, //标准 el-component-column 配置
                                                comType: '', //控件类型 input/select/number/date...
                                                visible: true, //是否在表单中显示，默认true，false时，表示不在表单中显示
                                                disabled: false, //是否禁用，默认false，true时，表示禁用该控件
                                                default: '', //默认值

                                                // comType === 'select' 时，需要配置 enumList
                                                enumList: [], //枚举列表
                                            },
                                            
                                            // 字段在详情面板中相关配置
                                            detailPanelOption: {
                                                ...eleComponentConfig, //标准 el-component-column 配置
                                            },
                                        },
                                    },
                                    required: [], //标记哪些字段是必填项
                                },
                                // table相关配置
                                tableConfig: {
                                    headerButtons: [{
                                        label: '', //按钮中文名
                                        eventKey: '', //按钮事件名
                                        //按钮事件具体配置
                                        eventOption: {
                                            //当 eventKey === 'showComponent' 时，需要配置 comName
                                            comName: '', //组件名称
                                        },
                                        ...elButtonConfig, //标准 el-button 配置
                                    }, ...], //表格头部按钮配置

                                    rowButtons: [{
                                        label: '', //按钮中文名
                                        eventKey: '', //按钮事件名
                                        eventOption: {
                                            params: {
                                                // paramKey = 参数的键值
                                                // rowValueKey = 参数值（当格式为 schema:tableKey时，到table中找相应的字段）
                                                paramKey: rowValueKey, //删除的行数据的key值
                                            }

                                        }, //按钮事件具体配置
                                        ...elButtonConfig, //标准 el-button 配置
                                    }, ...], //表格行按钮配置
                                }, //表格配置信息

                                // search-bar搜索配置信息
                                searchConfig: {},

                                // 动态组件 相关配置
                                componentConfig: {
                                    // create-form 表单相关配置
                                    createForm: {
                                        title: '', //表单标题
                                        saveBtnText: '', //保存按钮文本
                                    },
                                    // edit-form 表单相关配置
                                    editForm: {
                                        mainKey: '', //表单主键，用于唯一标识要修改的对象
                                        title: '', //表单标题
                                        saveBtnText: '', //保存按钮文本
                                    },
                                    // detail-panel 表单相关配置
                                    detailPanel: {
                                        mainKey: '', //表单主键，用于唯一标识要修改的对象
                                        title: '', //表单标题
                                    },

                                    //支持用户动态扩展
                                }, //模块组件
                            }, //schema模块的配置信息

                        }]
}
