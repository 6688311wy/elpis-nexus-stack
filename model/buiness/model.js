module.exports = {
    model: 'dashboard',
    name: '电商系统',
    desc: '电商系统模板',
    menu: [
        {
            key: 'prodect',
            name: '商品管理',
            menuType: 'module',
            moduleType: 'schema',
            schemaConfig: {
                api: '/api/proj/prodect',
                schema: {
                    type: 'object',
                    properties: {
                        prodect_id: {
                            type: 'string',
                            label: '商品ID',
                            tableOption: {
                                width: 200,
                                'show-overflow-tooltip': true
                            },
                            editFormOption: {
                                comType: 'input',
                                disabled: true,
                            },
                            detailPanelOption: {}
                        },
                        prodect_name: {
                            type: 'string',
                            label: '商品名称',
                            maxLength: 20,
                            minLength: 2,
                            tableOption: {
                                width: 200,
                            },
                            searchOption: {
                                comType: 'dynamicSelect',
                                api: '/api/proj/prodect_enum/list',
                            },
                            createFormOption: {
                                comType: 'input',
                                default: '全栈课程',
                            },
                            editFormOption: {
                                comType: 'input',
                            },
                            detailPanelOption: {}
                        },
                        price: {
                            type: 'number',
                            label: '商品价格',
                            minimum: 30,
                            maximum: 1000,
                            tableOption: {
                                width: 200,
                            },
                            searchOption: {
                                comType: 'select',
                                placeholder: '全部',
                                enumList: [
                                    {
                                        label: '-999',
                                        value: '',
                                    },
                                    {
                                        label: 39.9,
                                        value: 39.9,
                                    },
                                    {
                                        label: 199,
                                        value: 199,
                                    },
                                    {
                                        label: 799,
                                        value: 799,
                                    },
                                ]
                            },
                            createFormOption: {
                                comType: 'inputNumber',
                            },
                            editFormOption: {
                                comType: 'inputNumber',
                            },
                            detailPanelOption: {}
                        },
                        inventory: {
                            type: 'number',
                            label: '商品库存',
                            tableOption: {
                                width: 200,
                            },
                            searchOption: {
                                comType: 'input',
                                placeholder: '请输入库存',
                            },
                            createFormOption: {
                                comType: 'select',
                                enumList: [
                                    {
                                        label: '100',
                                        value: 100,
                                    },
                                    {
                                        label: '200',
                                        value: 200,
                                    },
                                    {
                                        label: '300',
                                        value: 300,
                                    },
                                ]
                            },
                            editFormOption: {
                                comType: 'select',
                                enumList: [
                                    {
                                        label: '100',
                                        value: 100,
                                    },
                                    {
                                        label: '200',
                                        value: 200,
                                    },
                                    {
                                        label: '300',
                                        value: 300,
                                    },
                                ]
                            },
                            detailPanelOption: {}
                        },
                        create_time: {
                            type: 'string',
                            label: '创建时间',
                            tableOption: {
                                width: 400
                            },
                            searchOption: {
                                comType: 'dateRange',
                            },
                            detailPanelOption: {}
                        },
                    },
                    required: ['prodect_name'],
                },
                tableConfig: {
                    headerButtons: [{
                        label: '新增商品',
                        eventKey: 'showComponent',
                        eventOption: {
                            comName: 'createForm',

                        },
                        type: 'primary',
                        plain: true,
                    }],
                    rowButtons: [
                        {
                            label: '查看详情',
                            eventKey: 'showComponent',
                            type: 'primary',
                            eventOption: {
                                comName: 'detailPanel',
                            },
                        },
                        {
                            label: '修改',
                            eventKey: 'showComponent',
                            type: 'warning',
                            eventOption: {
                                comName: 'editForm',
                            },
                        },
                        {
                            label: '删除',
                            eventKey: 'remove',
                            type: 'danger',
                            eventOption: {
                                params: {
                                    prodect_id: 'schema::prodect_id'
                                }
                            }
                        }]
                },
                componentConfig: {
                    createForm: {
                        title: '新增商品',
                        saveBtnText: '新增商品',
                    },
                    editForm: {
                        mainKey: 'prodect_id',
                        title: '修改商品',
                        saveBtnText: '修改商品',
                    },
                    detailPanel: {
                        mainKey: 'prodect_id',
                        title: '商品详情'
                    },
                },
            }
        },
        {
            key: 'order',
            name: '订单管理',
            menuType: 'module',
            moduleType: 'custom',
            customConfig: {
                path: '/todo',
            }
        },
        {
            key: 'client',
            name: '客户管理',
            menuType: 'module',
            moduleType: 'custom',
            customConfig: {
                path: '/todo',
            }
        },
    ]
}