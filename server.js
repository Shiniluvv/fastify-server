const fastify = require('fastify')({ logger: true });
const path = require('path');

// Раздача статики
fastify.register(require('@fastify/static'), {
  root: path.join(__dirname, 'public'),
  prefix: '/public/',
});

// Шаблонизатор Pug
fastify.register(require('@fastify/view'), {
  engine: { pug: require('pug') },
  root: path.join(__dirname, 'views'),
});

// Парсинг форм
fastify.register(require('@fastify/formbody'));

// Массив пользователей
let users = [
  { id: 1, name: 'Анна Иванова', email: 'anna@example.com' },
  { id: 2, name: 'Петр Сидоров', email: 'petr@example.com' },
];

// GET /users - список
fastify.get('/users', async (req, reply) => {
  return reply.view('users.pug', { users });
});

// GET /users/create - форма
fastify.get('/users/create', async (req, reply) => {
  return reply.view('create.pug');
});

// POST /users - добавление
fastify.post('/users', async (req, reply) => {
  const { name, email } = req.body;
  if (!name || !email) {
    return reply.status(400).send('Имя и email обязательны');
  }
  const newId = users.length ? Math.max(...users.map(u => u.id)) + 1 : 1;
  users.push({ id: newId, name, email });
  return reply.redirect('/users');
});

// Старый /api (опционально)
fastify.get('/api', async (request, reply) => {
  return reply.send('Запрос прошел успешно');
});

// 👇 РЕДИРЕКТ С КОРНЯ НА /users
fastify.get('/', async (req, reply) => {
  return reply.redirect('/users');
});

// Старт
const start = async () => {
  try {
    await fastify.listen({ port: 3000, host: '0.0.0.0' });
    console.log('Сервер запущен на http://localhost:3000');
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
