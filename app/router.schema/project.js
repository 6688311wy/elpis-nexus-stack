module.exports = {
    'api/project': {
		get: {
			query: {
				type: 'object',
				properties: {
					proj_key: {
						type: 'string'
					}
				},
				required: ['proj_key']
			}
		}
	},
    'api/project/list': {
        get: {
            query: {
                type: 'object',
                properties: {
                    proj_key: {
                        type: 'string',
                    },
                },
                // proj_key 可选：不传返回全量项目
            },
        }
    },
    'api/project/model_list': {
        'get': {
            // 请求头：签名参数必填，且格式需与签名中间件保持一致
            headers: {
                type: 'object',
                properties: {
                    s_sign: {
                        type: 'string',
                        pattern: '^[a-f0-9]{32}$',
                    },
                    s_t: {
                        type: 'string',
                        pattern: '^\\d{10,13}$',
                    },
                },
                required: ['s_sign', 's_t'],
            },
            // 查询参数：proj_key 可选，不传或 all 返回全部
            query: {
                type: 'object',
                properties: {
                    proj_key: {
                        type: 'string',
                        minLength: 1,
                    },
                },
            },
        }
    }
}
