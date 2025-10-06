import { prismaClient } from '@/lib/prisma/prisma-client';
import { Prisma } from '@prisma/client';

interface Input {
  contaId: string;
  nome?: string;
  dataNascimento?: Date;
  telefone?: string | null;
  email?: string;
}

interface Output {
  mensagem: string;
  contaAtualizada: {
    contaId: string;
    nome: string;
    dataNascimento: Date;
    telefone: string | null;
    email: string;
  };
}

export class EditarContaUseCase {
  static async execute({ contaId, nome, dataNascimento, telefone, email }: Input): Promise<Output> {
    const contaExistente = await prismaClient.conta.findUnique({
      where: { contaId },
    });

    if (!contaExistente) {
      throw new Error('Conta não encontrada');
    }

    if (email) {
      const emailExistente = await prismaClient.conta.findUnique({
        where: { email, NOT: { contaId } },
      });
      if (emailExistente) throw new Error('O Email informado já está em uso por outra conta');
    }

    if (telefone) {
      const telefoneExistente = await prismaClient.conta.findFirst({
        where: { telefone, NOT: { contaId } },
      });
      if (telefoneExistente) throw new Error('O Telefone informado já está em uso por outra conta');
    }

    const data: Prisma.ContaUpdateInput = {};

    if (email !== undefined) data.email = { set: email };
    if (telefone !== undefined) data.telefone = { set: telefone };
    if (nome !== undefined) data.nome = { set: nome };
    if (dataNascimento !== undefined) data.dataNascimento = { set: dataNascimento };

    const contaAtualizada = await prismaClient.conta.update({
      where: { contaId },
      data,
    });

    return { mensagem: 'Alteração concluída com sucesso', contaAtualizada };
  }
}
