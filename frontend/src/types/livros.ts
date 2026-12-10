export type TipoItemLivro = 'livro' | 'dvd' | 'artigo' | 'tcc' | 'outro';

export type TipoAutorLivro =
  | 'aut'
  | 'ctb'
  | 'trl'
  | 'ill'
  | 'edt'
  | 'cre'
  | 'com'
  | 'oth';

export interface AutorLivro {
  id_autor: number;
  nome_autor: string;
  tipo_autor: TipoAutorLivro;
  eh_autor_principal: boolean;
}

export interface AutorLivroDTO {
  id_autor: number;
  tipo_autor?: TipoAutorLivro;
  eh_autor_principal?: boolean;
}

export type AutorLivroInput = number | AutorLivroDTO;

export interface Livro {
  id_livro: number;
  titulo: string;
  editora: string;
  ano_publicacao: string;
  nome_assunto: string;
  nomes_autores: string;
  autores: AutorLivro[];
  cidade_publicacao?: string;
  descricao_fisica?: string;
  nota_resumo?: string;
  capa: string;
  isbn?: string | null;
  tipo_item?: TipoItemLivro;
  serie_colecao?: string | null;
  edicao?: string | null;
  volume?: string | null;
  classificacao?: string | null;
  numero_cutter?: string | null;
}

export interface CadastroLivroDTO {
  titulo: string;
  id_assunto: number;
  editora: string;
  ano_publicacao: number;
  autores: AutorLivroInput[];
  cidade_publicacao?: string;
  nota_resumo?: string;
  descricao_fisica?: string;
  capa?: string;
  isbn?: string | null;
  tipo_item?: TipoItemLivro;
  serie_colecao?: string | null;
  edicao?: string | null;
  volume?: string | null;
  classificacao?: string | null;
  numero_cutter?: string | null;
}

export interface LivroResponse {
  status: string;
  mensagem: string;
  dados: Livro | Livro[] | null;
}
