module.exports = (app, router) => {
    const { business: businessController } = app.controller;
    router.get('/api/proj/prodect', businessController.get.bind(businessController));
    router.post('/api/proj/prodect', businessController.create.bind(businessController));
    router.put('/api/proj/prodect', businessController.update.bind(businessController));
    router.delete('/api/proj/prodect', businessController.remove.bind(businessController));
    router.get('/api/proj/prodect/list', businessController.getList.bind(businessController));
    router.get('/api/proj/prodect_enum/list', businessController.getProdectEnumList.bind(businessController));
}