import { EditarContaUseCase } from '@/modules/edicao/usecases/editar-conta-usecase';
import { FastifyTypedInstance } from '@/types/fastify-typed-instance';
import { z } from 'zod';

export async function editarRotas(app: FastifyTypedInstance) {
  app.put(
    '/editar',
    {
      schema: {
        tags: ['edicao'],
        summary: 'Editar conta',
        description: 'Editar os dados da conta',
        body: z.object({
          nome: z.string().trim().optional(),
          dataNascimento: z.string().optional(),
          telefone: z.string().trim().optional(),
          email: z.email().trim().optional(),
        }),
        response: {
          200: z.object({
            mensagem: z.string(),
            contaAtualizada: z.object({
              contaId: z.string().uuid(),
              nome: z.string().nullable(),
              dataNascimento: z.date().nullable(),
              telefone: z.string().nullable(),
              email: z.string().nullable(),
            }),
          }),
          400: z.object({ erro: z.string() }),
          401: z.object({ erro: z.string() }),
          404: z.object({ erro: z.string() }),
          409: z.object({ erro: z.string() }),
          500: z.object({ erro: z.string() }),
        },
        security: [{ bearerAuth: [] }],
      },
      preHandler: [app.authenticate],
    },
    async (request, reply) => {
      try {
        const contaId = request.user.sub;
        const dados = request.body;
        const dataNascimento = dados.dataNascimento ? new Date(dados.dataNascimento) : undefined;

        const { mensagem, contaAtualizada } = await EditarContaUseCase.execute({
          contaId,
          nome: dados.nome,
          dataNascimento,
          telefone: dados.telefone,
          email: dados.email,
        });

        return reply.status(200).send({
          mensagem,
          contaAtualizada,
        });
      } catch (error: unknown) {
        const mensagem =
          error instanceof Error ? error.message : 'Erro interno, não foi possível registrar as alterações';

        if (mensagem === 'Conta não encontrada') {
          return reply.status(404).send({ erro: mensagem });
        }

        if (mensagem.includes('em uso')) return reply.status(409).send({ erro: mensagem });

        if (mensagem.includes('inválido') || mensagem.includes('preencha'))
          return reply.status(400).send({ erro: mensagem });

        return reply.status(500).send({ erro: mensagem });
      }
    }
  );
}
