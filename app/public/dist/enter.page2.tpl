<!DOCTYPE html>
<html lang="zh-CN">
<meta charset="UTF-8">
<head>
    <title>{{name}}</title>
    <link href="/static/normalize.css" rel="stylesheet">
    <link href="/static/logo.png" rel="icon" type="image/x-icon">
<script defer src="http://127.0.0.1:9002/public/dist/dev/js/runtime~entry.page2_aa8fb525.bundle.js"></script><script defer src="http://127.0.0.1:9002/public/dist/dev/js/vendor_2c8070de.bundle.js"></script><script defer src="http://127.0.0.1:9002/public/dist/dev/js/entry.page2_aa0e5f4f.bundle.js"></script></head>

<body style="margin:0">
    <div id="root"></div>
    <input id="env" value="{{ env }}" style="display:none"></input>
    <input id="option" value="{{ option }}" style="display:none"></input>
</body>
<script type="text/javascript">
    try {
        window.env = document.getElementById('env').value;
        const options = document.getElementById('option').value;
        window.options = JSON.parse(options);
    } catch (e) {
        console.log(e)
    }
</script>

</html>