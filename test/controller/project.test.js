const assert = require('assert');
const supertest = require('supertest');
const md5 = require('md5');
const eplisCore = require('../../elpis-core');

const signKey = 'kjjs06adcvnjgefdcnmg89kidj32ojgnd88';
const st = Date.now();

describe('测试 project 相关接口', function () {
    this.timeout(60000);
    let request;

    it('启动服务', async () => {
        const app = await eplisCore.start();
        request = supertest(app.listen());
    });

    it('GET /api/project/model_list', async () => {
        const res = await request
            .get('/api/project/model_list')
            .set('s_t', st)
            .set('s_sign', md5(`${signKey}_${st}`));
    
        assert(res.body.success === true);
        console.log(JSON.stringify(res.body));
        
        const resData = res.body.data;
        assert(resData.length > 0);

        for (let i = 0; i < resData.length; i++) {
            const item = resData[i];
            assert(item.model);
            assert(item.model.key);
            assert(item.model.name);

            assert(item.project);
            for (const projKey in item.project) {
                const proj = item.project[projKey];
                assert(proj.key);
                assert(proj.name);
            }
        }

    });
});