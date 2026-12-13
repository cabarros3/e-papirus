<?php
require_once '../../config/cors.php';
require_once '../../config/utils.php';
require_once '../../db/db.php';
require_once 'fields.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    enviarResposta("erro", "Método inválido. Use POST.", null, 405);
}

$data = json_decode(file_get_contents("php://input"));

// 1. Validação dos campos OBRIGATÓRIOS (baseado no seu NOT NULL)
// Nota: 'autores' não está na tabela livro, mas é obrigatório para a lógica do sistema.
if(
    !isset($data->id_assunto) || 
    !isset($data->titulo) || 
    !isset($data->editora) || 
    !isset($data->ano_publicacao) ||
    !isset($data->autores) || !is_array($data->autores)
) {
    enviarResposta("erro", "Dados incompletos. Informe id_assunto, titulo, editora, ano_publicacao e a lista de autores.", null, 400);
}

$camposCatalogacao = camposCatalogacaoDoLivro($data);
$autores = normalizarAutoresDoLivro($data->autores);

try {
    $pdo->beginTransaction();

    $sqlLivro = "INSERT INTO livro (
                    id_assunto, 
                    titulo, 
                    editora, 
                    cidade_publicacao, 
                    ano_publicacao, 
                    nota_resumo, 
                    capa, 
                    descricao_fisica,
                    isbn,
                    tipo_item,
                    serie_colecao,
                    edicao,
                    volume,
                    classificacao,
                    numero_cutter
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
    
    $stmt = $pdo->prepare($sqlLivro);
    
    $stmt->execute([
        $data->id_assunto,
        $data->titulo,
        $data->editora,
        isset($data->cidade_publicacao) ? $data->cidade_publicacao : null,
        $data->ano_publicacao,
        isset($data->nota_resumo) ? $data->nota_resumo : null,
        isset($data->capa) ? $data->capa : null,
        isset($data->descricao_fisica) ? $data->descricao_fisica : null,
        $camposCatalogacao['isbn'],
        $camposCatalogacao['tipo_item'],
        $camposCatalogacao['serie_colecao'],
        $camposCatalogacao['edicao'],
        $camposCatalogacao['volume'],
        $camposCatalogacao['classificacao'],
        $camposCatalogacao['numero_cutter']
    ]);

    $idLivro = $pdo->lastInsertId();

    $sqlAutor = "INSERT INTO livro_autor (
                    id_livro, id_autor, tipo_autor, eh_autor_principal
                ) VALUES (?, ?, ?, ?)";
    $stmtAutor = $pdo->prepare($sqlAutor);

    foreach ($autores as $autor) {
        $stmtAutor->execute([
            $idLivro,
            $autor['id_autor'],
            $autor['tipo_autor'],
            (int) $autor['eh_autor_principal'],
        ]);
    }

    $pdo->commit();
    enviarResposta("sucesso", "Livro cadastrado com sucesso!", ["id_livro" => $idLivro], 201);

} catch (PDOException $e) {
    $pdo->rollBack();
    enviarResposta("erro", "Erro ao salvar livro: " . $e->getMessage(), null, 500);
}
?>