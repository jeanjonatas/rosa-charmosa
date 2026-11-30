export type Depoimento = {
  nome: string;
  inicial: string;
  ocasiao: string;
  texto: string;
  nota: 5 | 4;
};

/**
 * Avaliações exibidas na Home.
 * Substitua pelos relatos reais copiados da Ficha do Google da Rosa Charmosa
 * (nome, ocasião e texto exatamente como publicados pelas clientes).
 */
export const depoimentos: Depoimento[] = [
  {
    nome: 'Amanda R.',
    inicial: 'A',
    ocasiao: 'Madrinha de casamento',
    texto:
      'Experiência incrível! A Rosa Charmosa me vestiu de um jeito que eu nem me reconheci — recebi elogios o dia inteiro. O atendimento é um carinho só.',
    nota: 5,
  },
  {
    nome: 'Beatriz S.',
    inicial: 'B',
    ocasiao: 'Formatura',
    texto:
      'Fiquei em dúvida entre três vestidos e as meninas me ajudaram com paciência infinita. O ajuste ficou perfeito, parecia feito pra mim.',
    nota: 5,
  },
  {
    nome: 'Carolina M.',
    inicial: 'C',
    ocasiao: 'Mãe dos noivos',
    texto:
      'Primeira vez alugando e amei. Preço justo, peças impecáveis e a tranquilidade de não precisar lavar depois. Já virei cliente.',
    nota: 5,
  },
];
