// 测试用例：测试 project 相关接口

const assert = require('assert');
const supertest = require('supertest');
const md5 = require('md5');
const eplisCore = require('../../elpis-core');

const signKey = 'kjjs06adcvnjgefdcnmg89kidj32ojgnd88';
const st = Date.now();

describe('测试 project 相关接口', function () {
    this.timeout(60000);

    let modelList;
    const projectList = [];
    let request;
    let server;

    before(() => {
        const app = eplisCore.start();
        server = app.server;
        modelList = require('../../model/index.js')(app);
        modelList.forEach((modelItem) => {
            const { model, project } = modelItem;
            if (project) {
                for (const projKey in project) {
                    projectList.push(project[projKey]);
                }
            }
        });
        request = supertest(server);
    });

    after(() => {
        if (server) {
            server.close();
        }
    });

    it('GET /api/project/list without proj_key', async () => {
        let temRequest = request.get('/api/project/list');
        temRequest = temRequest.set('s_t', st);
        temRequest = temRequest.set('s_sign', md5(`${signKey}_${st}`));
        const res = await temRequest;
        assert(res.body.success === true);

        const resData = res.body.data;
        assert(resData.length === projectList.length);
        for (let i = 0; i < resData.length; i++) {
            const item = resData[i];
            assert(item.key);
            assert(item.name);
            assert(item.modelKey);
            assert(item.desc !== undefined);
            assert(item.homePage !== undefined);
        }
    });

    it('GET /api/project/list with proj_key', async () => {
        const { key: projKey } = projectList[Math.floor(Math.random() * projectList.length)];

        const res = await request
            .get('/api/project/list')
            .query({ proj_key: projKey })
            .set('s_t', st)
            .set('s_sign', md5(`${signKey}_${st}`));

        assert(res.body.success === true);

        const resData = res.body.data;
        // proj_key 精确过滤，返回数组只应包含匹配的那一个项目
        assert(resData.length === 1, `proj_key=${projKey} 应精确返回 1 条, 实际 ${resData.length}`);
        assert(resData[0].key === projKey);
        assert(resData[0].modelKey);
        assert(resData[0].name);
        assert(resData[0].desc !== undefined);
        assert(resData[0].homePage !== undefined);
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
