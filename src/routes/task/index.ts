import { FastifyPluginAsync } from 'fastify'

const task: FastifyPluginAsync = async (fastify, opts): Promise<void> => {
  // quick debug to confirm file was loaded
  fastify.get('/', async (request, reply) => {
    return { ok: true, route: 'task' }
  })
  fastify.post('/add', async (request:any, reply) => {
    if (!fastify.mongo || !fastify.mongo.client) {
      reply.code(500).send({ error: 'MongoDB not initialized' })
      return
    }
    if(!request){
      reply.code(400).send({ error: 'No data provided' })
      return
    }
    const { title, completed, dateAdded } = request.body
    const tasks = await fastify.mongo.client
    .db('to-do')
    .collection('tasks')
    .insertOne({
        title:title,
        completed:completed,
        dateAdded:dateAdded
    })

    return tasks.insertedId?{ success: true, id: tasks.insertedId }:{ success: false  }
})
  fastify.delete('/delete/:id', async (request:any, reply) => {
    if (!fastify.mongo || !fastify.mongo.client) {
      reply.code(500).send({ error: 'MongoDB not initialized' })
      return
    }
    console.log('Deleting task with id:', request);
    const result = await fastify.mongo.client
    .db('to-do')
    .collection('tasks')
    .deleteOne({_id:fastify.mongo.ObjectId.createFromHexString(request.params.id) })
    return result.deletedCount === 1 ? true : false
})
 fastify.get(
    '/list',
    async (request: any, reply) => {
      if (!fastify.mongo?.client) {
        return reply.code(500).send({ error: 'MongoDB not initialized' });
      }

      const { limit = 50, offset = 0 } = request.query ?? {};
      const db = fastify.mongo.client.db('to-do');
      const col = db.collection('tasks');

      const cursor = col
        .find({}, { sort: { dateAdded: -1 } })
        .skip(Number(offset))
        .limit(Number(limit));

      const docs = await cursor.toArray();

      const tasks = docs.map((d: any) => ({
        id: d._id?.toString(),
        title: d.title as string,
        // if you stored date as string ISO, send it directly; if Date, convert to ISO:
        dateAdded: d.dateAdded instanceof Date ? d.dateAdded.toISOString() : d.dateAdded,
        completed: Boolean(d.completed),
      }));

      return reply.send({ tasks });
    }
  );
}
export default task