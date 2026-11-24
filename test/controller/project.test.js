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
		modelList.forEach(modelItem => {
			const { project } = modelItem;
			if (!project) return;
			for (const pKey in project) {
				projectList.push(project[pKey]);
			}
		});
		request = supertest(server);
	});

	after(() => {
		if (server) {
			server.close();
		}
	});

	function signedGet(path, query) {
		let req = request.get(path);
		req = req.set('s_t', st);
		req = req.set('s_sign', md5(`${signKey}_${st}`));
		if (query) {
			req = req.query(query);
		}
		return req;
	}

	// ====== GET /api/project ====== （按 proj_key 精确获取单个项目完整配置，proj_key 必填）

	it('GET /api/project without proj_key', async () => {
		const res = await signedGet('/api/project');
		assert(res.body.success === false, `应被参数校验拦截: ${JSON.stringify(res.body)}`);
		assert.strictEqual(res.body.code, 442);
		assert(res.body.message.indexOf(`request validate fail: data should have required property 'proj_key'`) > -1);
	});

	it('GET /api/project fail', async () => {
		const res = await signedGet('/api/project', { proj_key: 'xxxxxxxxxx' });
		assert(res.body.success === false);
		assert.strictEqual(res.body.code, 50000);
		assert.strictEqual(res.body.message, '获取项目异常');
	});

	it('GET /api/project with proj_key', async () => {
		for (let i = 0; i < projectList.length; ++i) {
			const projItem = projectList[i];
			const { key: projKey } = projItem;

			console.log(`---------- GET /api/project with proj_key: ${projKey}`);

			const res = await signedGet('/api/project', { proj_key: projKey });
			assert(res.body.success === true, `获取 ${projKey} 失败: ${JSON.stringify(res.body)}`);

			const resData = res.body.data;
			assert(resData.key === projKey);
			assert(resData.modelKey);
			assert(resData.name);
			assert(resData.desc !== undefined);
			assert(resData.homePage !== undefined);
			assert(resData.menu);
			assert(Array.isArray(resData.menu));

			resData.menu.forEach(menuItem => {
				checkMenuItem(menuItem);
			});
		}

		// 校验 menu 菜单
		function checkMenuItem(menuItem) {
			console.log('---------- GET /api/project with proj_key - menuKey:', menuItem.key);
			assert(menuItem.key);
			assert(menuItem.name);
			assert(menuItem.menuType);

			if (menuItem.menuType === 'group') {
				assert(menuItem.subMenu !== undefined);
				menuItem.subMenu.forEach(subMenuItem => {
					checkMenuItem(subMenuItem);
				});
			}

			if (menuItem.menuType === 'module') {
				checkModule(menuItem);
			}
		}

		// 检查 module 菜单配置
		function checkModule(menuItem) {
			const { moduleType } = menuItem;
			assert(moduleType);

			if (moduleType === 'sider') {
				const { siderConfig } = menuItem;
				assert(siderConfig);
				assert(siderConfig.menu);
				siderConfig.menu.forEach(siderMenuItem => {
					checkMenuItem(siderMenuItem);
				});
			}

			if (moduleType === 'iframe') {
				const { iframeConfig } = menuItem;
				assert(iframeConfig);
				assert(iframeConfig.path !== undefined);
			}

			if (moduleType === 'custom') {
				const { customConfig } = menuItem;
				assert(customConfig);
				assert(customConfig.path !== undefined);
			}

			if (moduleType === 'schema') {
				const { schemaConfig } = menuItem;
				assert(schemaConfig);
				assert(schemaConfig.api !== undefined);
				assert(schemaConfig.schema);
			}
		}
	});

	// ====== GET /api/project/list ====== （项目列表，proj_key 可选过滤）

	it('GET /api/project/list without proj_key', async () => {
		const res = await signedGet('/api/project/list');
		assert(res.body.success === true);

		const resData = res.body.data;
		assert(resData.length === projectList.length, `长度不匹配: ${resData.length} !== ${projectList.length}`);
		for (let i = 0; i < resData.length; ++i) {
			const item = resData[i];
			assert(item.modelKey);
			assert(item.key);
			assert(item.name);
			assert(item.desc !== undefined);
			assert(item.homePage !== undefined);
		}
	});

	it('GET /api/project/list with proj_key', async () => {
		const { key: projKey } = projectList[Math.floor(Math.random() * projectList.length)];
		console.log(`---------- GET /api/project/list with proj_key: ${projKey}`);

		const res = await signedGet('/api/project/list', { proj_key: projKey });
		assert(res.body.success === true);

		const resData = res.body.data;
		// service 精确过滤，只返回匹配的那一条
		assert.strictEqual(resData.length, 1, `proj_key=${projKey} 应精确返回 1 条`);
		assert(resData[0].key === projKey);
		assert(resData[0].modelKey);
		assert(resData[0].name);
		assert(resData[0].desc !== undefined);
		assert(resData[0].homePage !== undefined);
	});

	// ====== GET /api/project/model_list ======

	it('GET /api/project/model_list', async () => {
		const res = await signedGet('/api/project/model_list');
		assert(res.body.success === true);

		const resData = res.body.data;
		assert(resData.length > 0);

		for (let i = 0; i < resData.length; ++i) {
			const item = resData[i];
			assert(item.model);
			assert(item.model.key);
			assert(item.model.name);
			assert(item.project);
			for (const projKey in item.project) {
				assert(item.project[projKey].key);
				assert(item.project[projKey].name);
			}
		}
	});
});
