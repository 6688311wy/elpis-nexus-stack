module.exports = (app) => {
    const baseController = require('./base')(app);

    const sleep = (delay) => new Promise(resolve => setTimeout(resolve, delay));

    // 商品数据按项目缓存，新增/修改/删除直接操作这份数据
    const productStore = new Map();

    const buildDefaultProducts = (projKey) => [{
        prodect_id: '1',
        prodect_name: `${projKey} 大前端面试宝典`,
        price: 39.9,
        inventory: 100,
        create_time: '2023-07-03 00:00:00',
    },
    {
        prodect_id: '2',
        prodect_name: `${projKey} 前端求职之道`,
        price: 199,
        inventory: 200,
        create_time: '2023-02-14 00:00:00',
    },
    {
        prodect_id: '3',
        prodect_name: `${projKey} 大前端全栈实践`,
        price: 799,
        inventory: 300,
        create_time: '2024-11-17 00:00:00',
    }];

    const getProducts = (ctx) => {
        const key = ctx.projKey || 'default';
        if (!productStore.has(key)) {
            productStore.set(key, buildDefaultProducts(key));
        }
        return productStore.get(key);
    };

    const formatNow = () => {
        const date = new Date();
        const pad = (value) => String(value).padStart(2, '0');
        return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} `
            + `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
    };

    return class BusinessController extends baseController {
        getList(ctx) {
            const { prodect_name: prodectName, price, page, size } = ctx.request.query;
            let productList = getProducts(ctx);
            if (prodectName) {
                productList = productList.filter(item => item.prodect_name.includes(prodectName));
            }
            if (price) {
                productList = productList.filter(item => item.price === Number(price));
            }
            this.success(ctx, productList, size, page, size);
        }

        async create(ctx) {
            const {
                prodect_name: prodectName,
                price,
                inventory
            } = ctx.request.body;
            await sleep(500);
            const prodect = {
                prodect_id: String(Date.now()),
                prodect_name: prodectName,
                price,
                inventory,
                create_time: formatNow(),
            };
            getProducts(ctx).push(prodect);
            this.success(ctx, prodect);
        }

       async update(ctx) {
            const {
                prodect_id: prodectId,
                prodect_name: prodectName,
                price,
                inventory
            } = ctx.request.body;
            await sleep(500);
            const prodect = getProducts(ctx).find(item => item.prodect_id === String(prodectId));
            if (!prodect) {
                this.fail(ctx, '商品不存在', 50000);
                return;
            }
            Object.assign(prodect, {
                prodect_name: prodectName,
                price,
                inventory,
            });
            this.success(ctx, prodect);
        }
        async get(ctx){
            const { prodect_id: prodectId } = ctx.request.query;
            await sleep(500);
            const prodect = getProducts(ctx).find(item => item.prodect_id === String(prodectId));
            if (!prodect) {
                this.fail(ctx, '商品不存在', 50000);
                return;
            }
            this.success(ctx, prodect);
        }

        async remove(ctx) {
            const { prodect_id: prodectId } = ctx.request.body;
            await sleep(500);
            const productList = getProducts(ctx);
            const index = productList.findIndex(item => item.prodect_id === String(prodectId));
            if (index > -1) {
                productList.splice(index, 1);
            }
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

        getProductList(ctx) {
            return getProducts(ctx);
        }

    }
}
