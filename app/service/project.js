module.exports = (app) => {
    const BaseService = require('./base')(app);
    const modelList = require('../../model/index.js')(app);
    return class ProjectService extends BaseService {
        /**
            * 根据 projKey 获取项目配置
        */
        get(projKey) {
            let projConfig;
            modelList.forEach(modelItem => {
                if (modelItem.project[projKey]) {
                    projConfig = modelItem.project[projKey];
                }
            });
            return projConfig;
        }

        /**
         * 获取统一模型下的项目列表（如果无 projKey 则全量获取）
         */
        getList({ projKey }) {
            // 使用reduce方法
            return modelList.reduce((preList, modelItem) => {
                const { project } = modelItem;
                if (!project) {
                    return preList;
                }
                // 如果有传 projKey，则只追加匹配的那个项目；否则追加全部
                if (projKey) {
                    if (project[projKey]) {
                        preList.push(project[projKey]);
                    }
                } else {
                    for (const pKey in project) {
                        preList.push(project[pKey]);
                    }
                }
                return preList;
            }, []);
        }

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