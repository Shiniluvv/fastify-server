const fastify = require('fastify')({ logger: true });
const path = require('path');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

fastify.register(require('@fastify/static'), {
  root: path.join(__dirname, 'public'),
  prefix: '/public/',
});

fastify.register(require('@fastify/view'), {
  engine: { pug: require('pug') },
  root: path.join(__dirname, 'views'),
});

fastify.register(require('@fastify/formbody'));

fastify.get('/', async (req, reply) => {
  return reply.redirect('/users');
});

fastify.get('/users', async (req, reply) => {
  const users = await prisma.user.findMany();
  return reply.view('users.pug', { users });
});

fastify.get('/users/create', async (req, reply) => {
  return reply.view('create.pug');
});

fastify.post('/users', async (req, reply) => {
  const { name, email } = req.body;
  if (!name || !email) {
    return reply.status(400).send('Имя и email обязательны');
  }
  try {
    await prisma.user.create({
      data: { name, email }
    });
  } catch (err) {
    return reply.status(400).send('Пользователь с таким email уже существует');
  }
  return reply.redirect('/users');
});

fastify.get('/users/:id/edit', async (req, reply) => {
  const { id } = req.params;
  const user = await prisma.user.findUnique({
    where: { id: parseInt(id) }
  });
  if (!user) {
    return reply.status(404).send('Пользователь не найден');
  }
  return reply.view('edit.pug', { user });
});

fastify.post('/users/:id', async (req, reply) => {
  const { id } = req.params;
  const { name, email } = req.body;
  if (!name || !email) {
    return reply.status(400).send('Имя и email обязательны');
  }
  try {
    await prisma.user.update({
      where: { id: parseInt(id) },
      data: { name, email }
    });
  } catch (err) {
    return reply.status(400).send('Ошибка обновления: возможно, email уже занят');
  }
  return reply.redirect('/users');
});

fastify.post('/users/:id/delete', async (req, reply) => {
  const { id } = req.params;
  await prisma.user.delete({
    where: { id: parseInt(id) }
  });
  return reply.redirect('/users');
});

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