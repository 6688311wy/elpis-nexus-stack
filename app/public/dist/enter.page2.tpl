<!doctype html><html lang="zh-CN"><meta charset="UTF-8"><head><title>{{name}}</title><link href="/static/normalize.css" rel="stylesheet"><link href="/static/logo.png" rel="icon" type="image/x-icon"><script defer="defer" src="/dist/prod/js/runtime~entry.page2_114c29fc.bundle.js" crossoriginloading="anonymous"></script><script defer="defer" src="/dist/prod/js/vendor_b30f3d55.bundle.js" crossoriginloading="anonymous"></script><script defer="defer" src="/dist/prod/js/entry.page2_9e19091b.bundle.js" crossoriginloading="anonymous"></script></head><body style="margin:0"><div id="root"></div><input id="env" value="{{ env }}" style="display:none"><input id="option" value="{{ option }}" style="display:none"></body><script>try {
        window.env = document.getElementById('env').value;
        const options = document.getElementById('option').value;
        window.options = JSON.parse(options);
    } catch (e) {
        console.log(e)
    }</script></html>