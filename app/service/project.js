module.exports = (app) => {
    const BaseService = require('./base')(app);
    const modelList = require('../../model/index.js')(app);
    return class ProjectService extends BaseService {
      /**
       * 获取模型与项目的结构化数据
       * @param {string} projKey 项目标识，all 表示返回全部
       */
        async getModelList(projKey) {
            if (!projKey || projKey === 'all') {
                return modelList;
            }
            // 只保留指定项目，未命中项目的模型不再返回
            return modelList.reduce((result, item) => {
                const project = item.project || {};
                const matchedProject = Object.keys(project).reduce((matched, key) => {
                    if (key === projKey) {
                        matched[key] = project[key];
                    }
                    return matched;
                }, {});
                if (Object.keys(matchedProject).length > 0) {
                    result.push({
                        ...item,
                        project: matchedProject,
                    });
                }
                return result;
            }, []);
        }
    }
}