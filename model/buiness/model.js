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
                api: '/api/prodect',
                schema: {
                    type: 'object',
                    properties: {
                        prodect_id: {
                            type: 'string',
                            label: '商品ID',
                            tableOption: {
                                width: 300,
                                'show-overflow-tooltip': true
                            }
                        },
                        prodect_name: {
                            type: 'string',
                            label: '商品名称',
                            tableOption: {
                                width: 200,
                            }
                        },
                        price: {
                            type: 'number',
                            label: '商品价格',
                            tableOption: {
                                width: 200,
                            }
                        },
                        inventory: {
                            type: 'number',
                            label: '商品库存',
                            tableOption: {
                                width: 200,
                            }
                        },
                        create_time: {
                            type: 'string',
                            label: '创建时间',
                            tableOption: {

                            }
                        },
                    },
                    tableConfig: {
                        headerButtons: [{
                            label: '新增商品',
                            eventKey: 'showComponent',
                            type: 'primary',
                            plain: true,
                        }],
                        rowButtons: [{
                            label: '修改',
                            eventKey: 'showComponent',
                            type: 'warning',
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
                        }],

                    }
                }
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