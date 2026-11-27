module.exports = {
    name: '京东',
    desc: '京东电商系统',
    homePage: '/todo?proj_key=jd&key=prodect',
    menu: [{
        key: 'shop-setting',
        name: '店铺设置',
        menuType:'group',
        subMenu:[
            {
                key:'info-setting',
                name:'店铺信息',
                menuType:'module',
                moduleType:'custom',
                customConfig:{
                    path:'/todo',
                }
            },
            {
                key:'quality-setting',
                name:'店铺资质',
                menuType:'module',
                moduleType:'iframe',
                iframeConfig:{
                    path:'https://www.jd.com/',
                }
            }
        ]
    }]
}