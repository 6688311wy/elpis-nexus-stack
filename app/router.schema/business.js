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

    'api/proj/prodect':{
        delect:{
            body:{
                type:'object',
                properties: {
					prodect_id: {
						type: 'string'
					},
				},
				required: ['prodect_id'], //必传参数
            }
        }
    }

}
