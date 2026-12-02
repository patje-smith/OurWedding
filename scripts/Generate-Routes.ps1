$ErrorActionPreference = 'Stop'

$repositoryRoot = Split-Path -Parent $PSScriptRoot
$routes = @(
  @{ Path = 'en'; Source = 'index.html' },
  @{ Path = 'en\program'; Source = 'program.html' },
  @{ Path = 'en\guests'; Source = 'guests.html' },
  @{ Path = 'en\travel'; Source = 'travel.html' },
  @{ Path = 'it'; Source = 'index.html' },
  @{ Path = 'it\program'; Source = 'program.html' },
  @{ Path = 'it\guests'; Source = 'guests.html' },
  @{ Path = 'it\travel'; Source = 'travel.html' },
  @{ Path = 'hu'; Source = 'index.html' },
  @{ Path = 'hu\program'; Source = 'program.html' },
  @{ Path = 'hu\guests'; Source = 'guests.html' },
  @{ Path = 'hu\travel'; Source = 'travel.html' },
  @{ Path = 'program'; Source = 'program.html' },
  @{ Path = 'guests'; Source = 'guests.html' },
  @{ Path = 'travel'; Source = 'travel.html' }
)

foreach ($route in $routes) {
  $routeDirectory = Join-Path $repositoryRoot $route.Path
  $sourceFile = Join-Path $repositoryRoot $route.Source
  New-Item -ItemType Directory -Path $routeDirectory -Force | Out-Null
  Copy-Item -LiteralPath $sourceFile -Destination (Join-Path $routeDirectory 'index.html') -Force
}

Write-Output "Generated $($routes.Count) static route pages."
