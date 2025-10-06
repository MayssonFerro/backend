import { FastifyTypedInstance } from '@/types/fastify-typed-instance';
import { autenticacaoRotas } from './autenticacao';
import { editarRotas } from './editar';

export async function routes(app: FastifyTypedInstance) {
  app.register(autenticacaoRotas, { prefix: '/autenticacao' });
  app.register(editarRotas, { prefix: '/editar' });
}
