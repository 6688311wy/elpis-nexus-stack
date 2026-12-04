/**
 * 前端封装 curl 方法
 */
import axios from 'axios';
import md5 from 'md5';
import { ElMessage } from 'element-plus';

const curl = ({
    url, //请求地址
    method = 'post', //请求方法
    headers = {}, //请求头
    query = {}, //查询参数
    data = {}, //请求体
    responseType = 'json',//响应类型
    timeout = 60000,//超时时间
    errorMessage = '网络异常',//错误信息
}) => {
    //    接口签名处理(让接口变动态)
    const signKey = 'kjjs06adcvnjgefdcnmg89kidj32ojgnd88';
    const st = Date.now();
    const dtoHeaders = {
        ...headers,
        s_t: st,
        s_sign: md5(`${signKey}_${st}`),
    };
    if( url.indexOf('/api/proj/') > -1 && window.projKey){
        dtoHeaders.proj_key = window.projKey;
    }

    // 构造请求参数 (把参数转换为axios参数)
    const ajaxSetting = {
        url,
        method,
        headers,
        params: query,
        data,
        responseType,
        timeout,
        headers: dtoHeaders,
    };
    return axios.request(ajaxSetting).then((response) => {
        const resData = response.data || {};

        // 后端API返回格式
        const { success } = resData;

        // 失败处理
        if (!success) { //业务错误
            const { message, code } = resData;
            if (code === 442) { //参数错误
                ElMessage.error('请求参数错误');
            } else if (code === 445) {
                ElMessage.error('请求不合法');
            } else if(code === 446){
                ElMessage.error('缺少项目必要参数');
            }else if(code === 50000) {
                ElMessage.error(message);
            } else {
                ElMessage.error(errorMessage);
            }

            console.log(message);
            return Promise.resolve({ success, code, message });
        }

        // 成功处理
        const { data, metaData } = resData;
        return Promise.resolve({ success, data, metaData });


    }).catch((error) => {
        const { message } = error;
        if (message.match(/timeout/)) {
            return Promise.resolve({
                success: '请求超时',
                code: 504
            });
        }
        return Promise.resolve(error);
    })
}
export default curl;