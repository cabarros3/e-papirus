<?php

function camposCatalogacaoDoLivro($data, bool $atualizacao = false): array
{
    $tiposItem = ['livro', 'dvd', 'artigo', 'tcc', 'outro'];
    $campos = [];

    if (!$atualizacao || property_exists($data, 'tipo_item')) {
        $tipoItem = property_exists($data, 'tipo_item') ? $data->tipo_item : 'livro';

        if (!is_string($tipoItem) || !in_array($tipoItem, $tiposItem, true)) {
            enviarResposta("erro", "Tipo de item inválido.", null, 400);
        }

        $campos['tipo_item'] = $tipoItem;
    }

    foreach (['isbn', 'serie_colecao', 'edicao', 'volume', 'classificacao', 'numero_cutter'] as $campo) {
        if ($atualizacao && !property_exists($data, $campo)) {
            continue;
        }

        $valor = property_exists($data, $campo) ? $data->$campo : null;

        if ($valor !== null && !is_string($valor)) {
            enviarResposta("erro", "O campo {$campo} deve ser um texto.", null, 400);
        }

        $campos[$campo] = $valor === '' ? null : $valor;
    }

    return $campos;
}

function normalizarAutoresDoLivro($autores): array
{
    if (!is_array($autores)) {
        enviarResposta("erro", "A lista de autores é inválida.", null, 400);
    }

    $papeisPermitidos = ['aut', 'ctb', 'trl', 'ill', 'edt', 'cre', 'com', 'oth'];
    $autoresNormalizados = [];
    $idsAutor = [];
    $principalInformado = false;

    foreach ($autores as $autor) {
        $idAutor = is_object($autor) ? ($autor->id_autor ?? null) : $autor;
        $tipoAutor = is_object($autor) ? ($autor->tipo_autor ?? 'aut') : 'aut';
        $temIndicadorPrincipal = is_object($autor) && property_exists($autor, 'eh_autor_principal');
        $ehPrincipal = $temIndicadorPrincipal ? $autor->eh_autor_principal : false;

        if (filter_var($idAutor, FILTER_VALIDATE_INT) === false || (int) $idAutor < 1) {
            enviarResposta("erro", "Cada autor deve informar um id_autor válido.", null, 400);
        }

        $idAutor = (int) $idAutor;
        if (isset($idsAutor[$idAutor])) {
            enviarResposta("erro", "A lista de autores não pode conter duplicados.", null, 400);
        }
        $idsAutor[$idAutor] = true;

        if (!is_string($tipoAutor) || !in_array($tipoAutor, $papeisPermitidos, true)) {
            enviarResposta("erro", "Papel de autor inválido. Use um código MARC 21 suportado.", null, 400);
        }

        if ($temIndicadorPrincipal) {
            $principalInformado = true;
            if (!is_bool($ehPrincipal)) {
                enviarResposta("erro", "eh_autor_principal deve ser booleano.", null, 400);
            }
        }

        $autoresNormalizados[] = [
            'id_autor' => $idAutor,
            'tipo_autor' => $tipoAutor,
            'eh_autor_principal' => $ehPrincipal,
        ];
    }

    if (count($autoresNormalizados) > 0) {
        $principais = array_filter($autoresNormalizados, function ($autor) {
            return $autor['eh_autor_principal'];
        });

        if (!$principalInformado) {
            $autoresNormalizados[0]['eh_autor_principal'] = true;
        } elseif (count($principais) !== 1) {
            enviarResposta("erro", "Informe exatamente um autor principal.", null, 400);
        }
    }

    return $autoresNormalizados;
}
