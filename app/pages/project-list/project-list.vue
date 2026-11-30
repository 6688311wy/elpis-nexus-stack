<template>
    <div>
        <HeaderContainer title="项目列表">
            <template #main-content>
                <div v-loading="loading">
                    <div v-for="item in modeList" :key="item.model?.key">
                        <!-- 展示model信息 -->
                        <div class="model-panel">
                            <el-row type="flex" align="middle" class="model-row">
                                <div class="title">{{ item.model?.name }}</div>
                            </el-row>
                            <div class="divider"></div>
                        </div>

                        <!-- 展示project信息 -->
                        <el-row flex class="project-list">
                            <el-card v-for="projectItem in item.project" :key="projectItem.key" class="project-card">
                                <template #header>
                                    <div class="title"><span>{{ projectItem.name }}</span></div>
                                </template>
                                <div class="content">
                                    {{ projectItem.desc ?? '--' }}
                                </div>
                                <template #footer>
                                    <el-row justify="end">
                                        <el-button link type="primary" size="small"
                                            @click="handleEnter(projectItem)">进入</el-button>
                                    </el-row>

                                </template>
                            </el-card>


                        </el-row>
                    </div>
                </div>
            </template>
        </HeaderContainer>
    </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import $curl from '$common/curl.js';
// 在JS中，用大写开头的驼峰；在template中，用小写开头的驼峰 + '-'连接线
import HeaderContainer from '$widgets/header-container/header-container.vue';
const loading = ref(false);
const modeList = ref([]);

async function getModeList() {
    loading.value = true;
    const res = await $curl({
        url: '/api/project/model_list',
        method: 'get',
        query: {
            proj_key: 'all',
        },
        errorMessage: '获取项目列表失败'
    })
    if (!res || !res.success || !res.data) {
        return;
    }
    modeList.value = res.data;
    loading.value = false;


    console.log(modeList.value);
}

// 进入的方法
const handleEnter = (projectItem) => {
    const { origin } = window.location;
    //解释一下：projectItem.homePage是项目首页的路由，例如：/iframe、/schema、/todo
    window.open(`${origin}/view/dashboard#${projectItem.homePage}`);
}

onMounted(() => {
    getModeList();
})



</script>
<style lang="less" scoped>
.model-panel {
    margin: 20px 50px;
    min-width: 500px;

    .title {
        font-size: 25px;
        font-weight: bold;
        color: #e5e5e5;
    }

    .divider {
        margin-top: 10px;
        border-bottom: 1px solid #d7d7d7;
        width: 200px;
    }
}

.project-list {
    margin: 0 50px;

    .project-card {
        margin-right: 30px;
        margin-bottom: 20px;
        width: 300px;

        .title {
            font-size: 20px;
            font-weight: bold;
            color: #47a2ff;
        }

        .content {
            height: 80px;
            color: darkcyan;
            font-size: 16px;
            overflow: auto;
        }
    }
}
</style>
