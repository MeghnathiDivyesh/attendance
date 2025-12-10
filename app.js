const express = require('express');
const path = require('path');
const bodyParser = require('body-parser');
// const cors = require('cors');
const Response = require('./src/utils/response');
const response = new Response.init();
const CONFIG = require('./config/config');
const connectToDb = require('./config/mongo.connection');
const router = require('./src/routes/index');
require('./src/cron/index');
const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, '/public')));
// app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// ✅ Set EJS as the template engine
app.set('view engine', 'ejs');

// ✅ Define the views directory (where .ejs files will live)
app.set('views', path.join(__dirname, 'views'));

const server = require('http').createServer(app);

// Connect to database
connectToDb();

app.get('/', (req, res) => {
  return res.send('Server is running........');
});

app.use('/api', router);

app.use(function (req, res) {
  return response.notFound(res);
});

app.use(function (err, req, res) {
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};
  res.status(err.status || 500);
  res.send({
    status: err.status,
    message: err.message,
  });
});

const port = CONFIG.port;

server.listen(port, () => {
  console.log(`Server running on port: ${port}`);
});
