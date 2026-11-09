<!DOCTYPE html>
<html lang="zh-CN">

<head>
    <title>{{name}}</title>
    <link href="/static/normalize.css" rel="stylesheet">
    <link href="/static/logo.png" rel="icon" type="image/x-icon">
</head>

<body style="color:#f00">
    <h1>page1</h1>
    <input id="env" value="{{ env }}" style="display:none"></input>
    <input id="option" value="{{ option }}" style="display:none"></input>
    <button onclick="handleClick()">发送请求</button>
</body>

<script src="https://unpkg.com/axios@1.6.7/dist/axios.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/js-md5@0.8.3/src/md5.min.js"></script>
<script type="text/javascript">
    try {
        window.env = document.getElementById('env').value;
        const options = document.getElementById('options').value;
        window.options = JSON.parse(options);
    } catch (e) {
        console.log(e)
    }

    const handleClick = async () => {
        const signKey = 'kjjs06adcvnjgefdcnmg89kidj32ojgnd88';
        const st = Date.now();
        axios.request({
            method: 'get',
            url: '/api/project/list',
            params: { page: 1, size: 2, proj_key: 'test' },
            headers: {
                's_sign': md5(`${signKey}_${st}`),
                's_t': st,
            }
        })

    }
</script>

</html>