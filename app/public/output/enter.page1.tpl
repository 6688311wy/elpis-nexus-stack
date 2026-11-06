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
<script type="text/javascript">
    try {
        window.env = document.getElementById('env').value;
        const options = document.getElementById('options').value;
        window.options = JSON.parse(options);
    } catch (e) {
        console.log(e)
    }

    const handleClick = async () => {
        const res = await axios.get('/api/project/list');
        console.log(res.data);

        // axios.request({
        //     method: 'post',
        //     url: '/api/project/list',
        //     data: {
        //         a: 1, b: 2, c: 3
        //     },
        // })
    }
</script>

</html>