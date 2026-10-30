const Koa = require('koa');

//Koa app实例
const app = new Koa();

try {
    const port = process.env.PORT || 8080;
    const host = process.env.IP || '0.0.0.0';

    app.listen(port, host, () => {
        console.log(`Server running on port: ${port}`);
    });

} catch (err) {
    console.error(err);
}