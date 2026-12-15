module.exports = {
	'api/proj/prodect/list': {
		get: {
			query: {
				type: 'object',
				properties: {
					page: {
						type: 'string'
					},
					size: {
						type: 'string'
					}
				},
				required: ['page', 'size'], //必传参数
			}
		}
	},

	'api/proj/prodect': {
		get: {
			query: {
				type: 'object',
				properties: {
					prodect_id: {
						type: 'string'
					},
				},
				required: ['prodect_id'], //必传参数
			}
		},
		post: {
			body: {
				type: 'object',
				properties: {
					prodect_name: {
						type: 'string'
					},
					price: {
						type: 'number'
					},
					inventory: {
						type: 'number'
					},
				},
				required: ['prodect_name'], //必传参数
			}
		},
		put:{
			body: {
				type: 'object',
				properties: {
					prodect_id: {
						type: 'string'
					},
					prodect_name: {
						type: 'string'
					},
					price: {
						type: 'number'
					},
					inventory: {
						type: 'number'
					},
				},
				required: ['prodect_id','prodect_name'], //	必传参数
			}
		},
        delect: {
			body: {
				type: 'object',
				properties: {
					prodect_id: {
						type: 'string'
					},
				},
				required: ['prodect_id'], //必传参数
			}
		},
	}

}
