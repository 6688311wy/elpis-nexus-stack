module.exports = (app) => {
    const baseController = require('./base')(app);
    return class BusinessController extends baseController {
        getProductList(ctx) {
            const { prodect_name: prodectName, price, page, size } = ctx.request.query;
            let productList = [{
                prodect_id: 1,
                prodect_name: `${ctx.projKey} 大前端面试宝典`,
                price: 39.9,
                inventory: 100,
                create_time: '2023-07-03 00:00:00',
            },
            {
                prodect_id: 2,
                prodect_name: `${ctx.projKey} 前端求职之道`,
                price: 199,
                inventory: 200,
                create_time: '2023-02-14 00:00:00',
            },
            {
                prodect_id: 3,
                prodect_name: `${ctx.projKey} 大前端全栈实践`,
                price: 799,
                inventory: 300,
                create_time: '2024-11-17 00:00:00',
            }]
            if (prodectName) {
                productList = productList.filter(item => item.prodect_name.includes(prodectName));
            }
            if (price) {
                productList = productList.filter(item => item.price === Number(price));
            }
            this.success(ctx, productList, size, page, size);
        }

        create(ctx) {
            const {
                prodect_name: prodectName,
                price,
                inventory
            } = ctx.request.body;
            this.success(ctx, {
                prodect_id: Date.now(),
                prodect_name: prodectName,
                price,
                inventory,
            });
        }

        remove(ctx) {
            const { prodect_id: prodectId } = ctx.request.body;
            this.success(ctx, {
                projKey: ctx.projKey,
                prodect_id: prodectId,
            });
        }

        getProdectEnumList(ctx) {
            this.success(ctx, [
                {
                    label: '全部',
                    value: '',
                },
                {
                    label: `${ctx.projKey} -大前端面试宝典`,
                    value: `${ctx.projKey} 大前端面试宝典`,
                },
                {
                    label: `${ctx.projKey} -前端求职之道`,
                    value: `${ctx.projKey} 前端求职之道`,
                },
                {
                    label: `${ctx.projKey} -大前端全栈实践`,
                    value: `${ctx.projKey} 大前端全栈实践`,
                },
            ]);
        }


    }
}
