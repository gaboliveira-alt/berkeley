# Simulador do Algoritmo Berkeley

Simulador interativo do algoritmo de sincronização de relógios em sistemas distribuídos, desenvolvido para a disciplina de Sistemas Distribuídos, utilizando o estilo de desenvolvimento VibeCoding.

## O que é o Algoritmo Berkeley

O Algoritmo de Berkeley é um protocolo de sincronização de relógios utilizado em sistemas distribuídos. Um servidor (coordenador) consulta o horário de cada cliente da rede, calcula a média dos tempos (com remoção de outliers) e determina o ajuste necessário para que todos os relógios fiquem sincronizados.

## Funcionalidades

- Definir o horário de referência do servidor coordenador
- Adicionar múltiplos clientes, cada um com seu horário local
- Opcionalmente, definir o horário de envio de cada cliente (momento no relógio do cliente em que a resposta foi enviada)
- Executar o algoritmo de Berkeley com cálculo da média e remoção de outliers (IQR para 4 ou mais clientes)
- Visualizar:
  - O novo clock lógico global (horário sincronizado)
  - O ajuste aplicado em cada cliente (em minutos)
  - A ordem original dos envios (ordenada por horário de envio)
  - A ordem após a sincronização (ordenada pelo novo horário)

## Como executar

O projeto é composto apenas por arquivos estáticos (HTML, CSS e JavaScript). Não há dependências externas, nem necessidade de instalar pacotes ou configurar banco de dados.

### Opção 1: Abrir diretamente no navegador

1. Baixe ou clone este repositório
2. Navegue até a pasta do projeto
3. Abra o arquivo `index.html` no seu navegador (Chrome, Firefox, Edge)

### Opção 2: Servidor local (recomendado)

Caso prefira usar um servidor HTTP local (por exemplo, se algum recurso do navegação exigir):

**VS Code (Live Server):**
- Instale a extensão "Live Server"
- Clique com o botão direito no `index.html`
- Selecione "Open with Live Server"

## Estrutura do projeto

```
index.html              Página principal
css/
  base.css              Variáveis, reset, tipografia
  components.css        Botões, formulários, tabelas, legendas
  pages.css             Estilos específicos das seções
js/
  main.js               Ponto de entrada, eventos, inicialização
  berkeley/
    domain.js           Algoritmo puro (cálculo da média, validação de horários, ajustes)
    state.js            Gerenciamento de estado (servidor, clientes, resultados)
    ui.js               Renderização da interface (configuração e resultados)
```

## Tecnologias utilizadas

- HTML5
- CSS3 (variáveis CSS, layout com Grid)
- JavaScript (ES6+)
- Nenhuma dependência externa ou framework