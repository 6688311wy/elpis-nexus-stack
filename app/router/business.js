module.exports = (app, router) => {
    const { business: businessController } = app.controller;
    router.get('/api/proj/prodect/list', businessController.getProductList.bind(businessController));
    router.delete('/api/proj/prodect', businessController.remove.bind(businessController));
}