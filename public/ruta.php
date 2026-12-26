<?php
/**
 * Sirve index.html en /proyectos, /proyectos/<id> y /sobre-mi con título, descripción,
 * imagen y datos estructurados propios (Google, WhatsApp y LinkedIn los leen sin JavaScript).
 * Los datos salen del JSON-LD de index.html: no hay nada que mantener aquí.
 * Los títulos deben coincidir con updateTitle() de index.html.
 */
const SITIO = 'https://rokoarraez.com';

$ruta = (string) parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH);
$limpia = rtrim($ruta, '/');
if (!preg_match('~^/(?:proyectos(?:/([a-z0-9-]+))?|sobre-mi)$~', $limpia, $m)) {
    header('Location: /', true, 301);
    exit;
}
if ($ruta !== $limpia) {
    $consulta = (string) ($_SERVER['QUERY_STRING'] ?? '');
    header('Location: ' . $limpia . ($consulta !== '' ? '?' . $consulta : ''), true, 301);
    exit;
}

header('Content-Type: text/html; charset=UTF-8');
header('Cache-Control: no-cache, must-revalidate');

$html = file_get_contents(__DIR__ . '/index.html');
if ($html === false) {
    http_response_code(503);
    exit;
}

$abre = '<script type="application/ld+json">';
$ini = strpos($html, $abre);
$fin = $ini === false ? false : strpos($html, '</script>', $ini);
$datos = $fin === false ? null : json_decode(substr($html, $ini + strlen($abre), $fin - $ini - strlen($abre)), true);
if (!is_array($datos) || empty($datos['@graph'])) {
    echo $html; // sin datos legibles: la página funciona igual, con la cabecera general
    exit;
}

$nodos = [];
foreach ($datos['@graph'] as $nodo) {
    $nodos[$nodo['@type']] = $nodo;
}
$obras = [];
foreach ($nodos['ItemList']['itemListElement'] ?? [] as $x) {
    $obras[$x['item']['url'] ?? ''] = $x['item'];
}

$url = SITIO . $limpia;
$imagen = SITIO . '/og-image.jpg';
$alt = 'Luis Roko Arraez, diseñador UX/UI y diseñador gráfico';
$tipo = 'website';
$indexar = true;
$migas = [['Inicio', SITIO . '/']];
$pagina = ['@type' => 'WebPage', '@id' => $url . '#webpage', 'url' => $url, 'inLanguage' => 'es',
    'isPartOf' => ['@id' => SITIO . '/#website']];
$grafo = [$nodos['Person'] ?? null, $nodos['WebSite'] ?? null];

if (!empty($m[1]) && isset($obras[$url])) {
    $obra = $obras[$url];
    $titulo = $obra['name'] . ' — ' . $obra['genre'] . ' | Roko Arraez';
    $texto = $obra['description'];
    $alt = 'Proyecto ' . $obra['name'] . ', por Roko Arraez';
    $tipo = 'article';
    $propia = '/og-' . $m[1] . '.jpg';
    if (is_file(__DIR__ . $propia)) {
        $imagen = SITIO . $propia . '?v=' . filemtime(__DIR__ . $propia);
    }
    $migas[] = ['Proyectos', SITIO . '/proyectos'];
    $migas[] = [$obra['name'], $url];
    $obra['@id'] = $url . '#project';
    $pagina['mainEntity'] = ['@id' => $obra['@id']];
    $grafo[] = $obra;
} elseif ($limpia === '/sobre-mi') {
    $titulo = 'Sobre mí — Luis Roko Arraez, Product Designer';
    $texto = 'Conoce a Luis "Roko" Arraez: Product Designer en Chile con más de 7 años de experiencia en diseño UX/UI, branding, sistemas de diseño y frontend.';
    $migas[] = ['Sobre mí', $url];
    $pagina['@type'] = 'ProfilePage';
    $pagina['mainEntity'] = ['@id' => SITIO . '/#person'];
} else {
    $titulo = 'Proyectos de diseño UX/UI y gráfico | Roko Arraez';
    $texto = 'Proyectos de Luis "Roko" Arraez: sitios web, producto digital, identidad visual, logotipos y packaging para marcas de Chile y otros países.';
    $url = SITIO . '/proyectos';
    if (!empty($m[1])) { // proyecto inexistente o retirado: se muestra el listado, pero Google no lo guarda
        http_response_code(404);
        $indexar = false;
    }
    $migas[] = ['Proyectos', $url];
    $pagina['@type'] = 'CollectionPage';
    $pagina['@id'] = $url . '#webpage';
    $pagina['url'] = $url;
    if (isset($nodos['ItemList'])) {
        $pagina['mainEntity'] = ['@id' => $nodos['ItemList']['@id']];
        $grafo[] = $nodos['ItemList'];
    }
}

$pagina['name'] = $titulo;
$pagina['description'] = $texto;
$pagina['primaryImageOfPage'] = $imagen;
$lista = [];
foreach ($migas as $i => $miga) {
    $lista[] = ['@type' => 'ListItem', 'position' => $i + 1, 'name' => $miga[0], 'item' => $miga[1]];
}
$grafo[] = $pagina;
$grafo[] = ['@type' => 'BreadcrumbList', '@id' => $url . '#breadcrumb', 'itemListElement' => $lista];
$ld = json_encode(['@context' => 'https://schema.org', '@graph' => array_values(array_filter($grafo))],
    JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_PRETTY_PRINT);

$e = function ($v) { return htmlspecialchars($v, ENT_QUOTES, 'UTF-8'); };
$valores = [
    'name="description"' => $texto,
    'property="og:type"' => $tipo,
    'property="og:url"' => $url,
    'property="og:title"' => $titulo,
    'property="og:description"' => $texto,
    'property="og:image"' => $imagen,
    'property="og:image:alt"' => $alt,
    'name="twitter:url"' => $url,
    'name="twitter:title"' => $titulo,
    'name="twitter:description"' => $texto,
    'name="twitter:image"' => $imagen,
];
if (!$indexar) {
    $valores['name="robots"'] = 'noindex, follow';
}

$cabeza = substr($html, 0, $ini);
$cabeza = preg_replace_callback('~<title>[^<]*</title>~', function () use ($e, $titulo) {
    return '<title>' . $e($titulo) . '</title>';
}, $cabeza, 1);
$cabeza = preg_replace_callback('~<meta ((?:name|property)="[^"]+") content="[^"]*">~', function ($x) use ($e, $valores) {
    return isset($valores[$x[1]]) ? '<meta ' . $x[1] . ' content="' . $e($valores[$x[1]]) . '">' : $x[0];
}, $cabeza);
$cabeza = preg_replace_callback('~(<link rel="(?:canonical|alternate)"[^>]*href=")[^"]*(")~', function ($x) use ($e, $url) {
    return $x[1] . $e($url) . $x[2];
}, $cabeza);

echo $cabeza, $abre, "\n", $ld, "\n    ", substr($html, $fin);
