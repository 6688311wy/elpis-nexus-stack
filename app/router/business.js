module.exports = (app, router) => {
    const { business: businessController } = app.controller;
    router.post('/api/proj/prodect', businessController.create.bind(businessController));
    router.get('/api/proj/prodect/list', businessController.getProductList.bind(businessController));
    router.delete('/api/proj/prodect', businessController.remove.bind(businessController));
     router.get('/api/proj/prodect_enum/list', businessController.getProdectEnumList.bind(businessController));
}