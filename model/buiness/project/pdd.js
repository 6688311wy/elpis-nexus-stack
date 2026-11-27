module.exports = {
    model: 'dashboard',
    name: '拼多多电商系统',
    desc: '拼多多电商系统',
    homePage: '/todo?proj_key=pdd&key=prodect',
    menu: [
        {
            key: 'prodect',
            name: '商品管理（拼多多）',
        },
        {
            key: 'client',
            name: '客户管理（拼多多）',
        },
        {
            key: 'data',
            name: '数据分析',
            menuType: 'module',
            moduleType: 'sider',
            siderConfig: {
                menu: [
                    {
                        key: 'analysis',
                        name: '电商罗盘',
                        menuType: 'module',
                        moduleType: 'custom',
                        customConfig: {
                            path: '/todo',
                        }
                    },
                    {
                        key: 'sider-search',
                        name: '信息查询',
                        menuType: 'module',
                        moduleType: 'iframe',
                        iframeConfig: {
                            path: 'http://www.baidu.com/',
                        }
                    }
                ]
            }
        },
        {
            key: 'search',
            name: '总信息查询',
            menuType: 'module',
            moduleType: 'iframe',
            iframeConfig: {
                path: 'http://www.baidu.com/',
            }
        }
    ]

}