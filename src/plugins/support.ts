import fp from 'fastify-plugin'
import fastifyMongo from '@fastify/mongodb';

export interface SupportPluginOptions {
  // Specify Support plugin options here
}

// The use of fastify-plugin is required to be able
// to export the decorators to the outer scope
export default fp<SupportPluginOptions>(async (fastify, opts) => {
   await fastify.register(fastifyMongo, {
    url: process.env.MONGO_URL!,   // <— put your URI in .env, DO NOT hardcode
    forceClose: true,
  });
})

// When using .decorate you have to specify added properties for Typescript
declare module 'fastify' {
  export interface FastifyInstance {
    someSupport(): string;
  }
}
