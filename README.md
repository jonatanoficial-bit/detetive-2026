# Last Call Dispatch Operator

**Last Call Dispatch Operator** é um simulador de central de emergência (polícia/bombeiros) com foco em realismo, educação e imersão. O jogo foi desenvolvido como uma aplicação web estática que pode ser hospedada gratuitamente em serviços como GitHub Pages ou Vercel sem necessidade de backend. A interface utiliza um tema escuro com glassmorphism e foi pensada primeiro para dispositivos móveis, mas funciona bem em desktops.

## Como jogar

1. Abra o arquivo `index.html` em qualquer navegador moderno. O jogo não necessita de conexão após o carregamento inicial.
2. Na barra superior (HUD) você verá o turno atual, tempo restante, pontos, chamadas na fila e seu posto na carreira.
3. Na coluna da esquerda há uma fila de chamadas. Clique em uma chamada para atendê‑la.
4. Na coluna da direita aparece a conversa com o solicitante. Use o botão **Perguntar** para fazer as perguntas obrigatórias. As respostas do cidadão serão exibidas gradualmente com efeito de máquina de escrever.
5. Após coletar todas as informações, selecione as unidades adequadas e clique em **Despachar**. A pontuação e a evolução da carreira dependem da escolha correta.
6. Trotes devem ser encerrados sem despachar unidades. Preste atenção às respostas para identificar sinais de trote.

## Estrutura do projeto

```
last_call_dispatch_operator/
├── index.html         # página principal
├── styles.css         # tema visual (glassmorphism, responsivo)
├── js/                # código JavaScript modular
│   ├── app.js         # inicialização da aplicação
│   ├── state.js       # gerenciamento de estado global
│   └── core/          # motor de jogo, protocolos, despacho, pontuação
│       ├── engine.js
│       ├── rng.js
│       ├── protocol.js
│       ├── dispatcher.js
│       ├── scoring.js
│       ├── evolution.js
│       └── ...
│   └── ui/            # renderização da interface e componentes
│       ├── render.js
│       ├── components.js
│       ├── typewriter.js
│       └── toasts.js
│   └── data/          # carregamento e validação dos dados
│       ├── loader.js
│       └── validators.js
│   └── storage/       # salvamento e configurações
│       ├── save.js
│       └── settings.js
├── data/              # arquivos de dados expansíveis
│   ├── cities.json    # cidades e regiões
│   ├── units.json     # unidades de polícia e bombeiros
│   ├── cases.json     # definições de casos (protocolos, despachos, resultados)
│   ├── localization.json # textos traduzíveis (pt‑BR/en‑US)
│   ├── audio.json     # mapeamento futuro de sons (placeholder)
│   └── backgrounds.json # associação entre regiões e imagens de fundo
├── assets/            # arquivos estáticos
│   ├── bg/            # fundos de interface
│   ├── sfx/           # efeitos sonoros (vazio)
│   └── ui/            # ícones e gráficos (vazio)
└── README.md          # este guia
```

## Guia de expansão

Uma das exigências críticas deste projeto é permitir a adição de novas cidades, unidades, casos e fundos sem modificar a lógica de código. A expansão é feita exclusivamente através de arquivos na pasta `data/` e, quando necessário, adicionando imagens em `assets/`.

### Adicionar uma cidade

1. Abra `data/cities.json`.
2. Insira um novo objeto com as seguintes propriedades:

   - `id`: identificador único (ex.: "porto_alegre").
   - `name`: nome exibido ao jogador.
   - `country`: país da cidade.
   - `region`: estado ou região administrativa.
   - `emergencyNumbers`: objeto com os números de emergência, por exemplo `{ "police": "190", "fire": "193" }`.
   - `timezone`: fuso horário no formato [IANA](https://www.iana.org/time-zones) (ex.: "America/Sao_Paulo").
   - `tags`: lista de rótulos usados para filtragem (ex.: `["br", "sul"]`).

3. Salve o arquivo. Não é necessário reiniciar nenhum código; a próxima vez que o jogo for carregado ele reconhecerá a nova cidade.

### Adicionar unidades

1. Abra `data/units.json`.
2. Adicione um novo objeto contendo:
   - `unitId`: identificador único (ex.: "gaeco").
   - `name`: nome público (ex.: "GAECO").
   - `agency`: "police" ou "fire".
   - `region`: lista de IDs de cidades onde a unidade está disponível ou tags genéricas (ex.: `["sp"]`).
   - `role`: função principal da unidade. Os papéis são arbitrários, mas use nomes consistentes (ex.: "swat", "patrol", "fire_engine", "ambulance", "hazmat", "air_support").
   - `capabilityTags`: lista de capacidades extras (opcional).
   - `cooldownSec`: tempo em segundos antes que a unidade fique disponível novamente (placeholder).
   - `availabilityRules`: regras específicas (opcional).

As unidades são agrupadas no painel de despacho pelo campo `agency`. Para que uma unidade apareça em determinado caso, assegure que o `agency` do caso corresponda ao `agency` da unidade.

### Adicionar um caso

1. Abra `data/cases.json`.
2. Crie um novo objeto com estas propriedades:
   - `caseId`: identificador único.
   - `agency`: "police" ou "fire" (determina quais unidades podem ser despachadas).
   - `regionTags` ou `cityTags`: lista de tags ou IDs de cidades que permitem que este caso apareça nessas regiões.
   - `title`: título breve exibido na fila.
   - `introCallerLine`: primeira linha dita pelo solicitante (inicializa a transcrição).
   - `baseSeverity`: "prank", "low", "medium" ou "high".
   - `protocol`: descreve a sequência de perguntas.
     - `requiredQuestions`: lista de IDs de perguntas obrigatórias para avançar ao despacho.
     - `questions`: lista de perguntas com:
       - `id`: identificador da pergunta.
       - `prompt`: texto que o operador lê ao jogador.
       - `response`: resposta pré‑programada do solicitante (exibe na transcrição ao fazer a pergunta).
       - `addsFacts`: fatos coletados para uso futuro (opcional).
       - `scoreImpact`: impacto direto na pontuação ao perguntar (placeholder).
       - `timeCostSec`: tempo consumido ao fazer a pergunta (ainda não implementado).
   - `dispatch`: define as unidades necessárias.
     - `correctRoles`: lista de funções indispensáveis para sucesso.
     - `alternativeRoles`: funções que cobrem parcialmente a necessidade.
   - `outcomes`: textos exibidos após o encerramento e deltas manuais de pontuação/XP.
   - `fairness`: parâmetros de geração (não implementados na versão atual, mas mantenha os campos para compatibilidade futura).

Exemplo resumido:

```json
{
  "caseId": "new_case1",
  "agency": "police",
  "regionTags": ["br"],
  "title": "Furto de veículo",
  "introCallerLine": "Acabaram de roubar meu carro!",
  "baseSeverity": "medium",
  "protocol": {
    "requiredQuestions": ["addr", "desc"],
    "questions": [
      {"id": "addr", "prompt": "Qual o endereço?", "response": "Rua A, 50."},
      {"id": "desc", "prompt": "Descreva o veículo.", "response": "Um sedan prata."}
    ]
  },
  "dispatch": {
    "correctRoles": ["patrol"],
    "alternativeRoles": []
  },
  "outcomes": {
    "success": {"text": "Veículo recuperado.", "scoreDeltas": {"points": 8, "xp": 15}},
    "partial": {"text": "Veículo localizado, mas danificado.", "scoreDeltas": {"points": 4, "xp": 8}},
    "fail": {"text": "Veículo não encontrado.", "scoreDeltas": {"points": -4, "xp": 0}}
  },
  "fairness": {"maxSpawnWeight": 3, "minSpawnCooldown": 60, "rarity": 1}
}
```

### Adicionar fundos

1. Gere ou providencie uma imagem (JPG/PNG) sem rostos humanos ou marcas registradas e salve em `assets/bg/`. A resolução recomendada é 1024×768 ou superior.
2. Abra `data/backgrounds.json` e adicione uma nova chave/valor onde a chave é o tag ou id da região e o valor é o nome do arquivo. Por exemplo:

```json
{
  "br_sul": "central_sul.png"
}
```

3. Caso deseje usar o fundo em múltiplas regiões, reutilize a mesma entrada ou crie chaves diferentes apontando para o mesmo arquivo.

### Versionamento de cache

Para garantir que navegadores carreguem as versões mais recentes dos arquivos após uma atualização, este projeto inclui um parâmetro de consulta `?v=1` nos links de `index.html`. Ao efetuar mudanças significativas (por exemplo, novos casos ou estilos), incremente o valor em todos os links de CSS e JavaScript no `index.html` (por exemplo, `styles.css?v=2` e `app.js?v=2`). Isso força o navegador a baixar os arquivos atualizados.

## Contribuição e modo desenvolvedor

O projeto inclui uma arquitetura modular que facilita a substituição e a extensão de componentes. Utilize o console do navegador (F12) para observar logs do modo desenvolvedor. Algumas validações extras são executadas quando erros ocorrem na carga dos dados. Para habilitar recursos de depuração adicionais, ajuste a chave `devMode` em `storage/settings.js`.

## Fontes e inspiração

As perguntas obrigatórias foram elaboradas com base em orientações públicas de centrais de emergência. Por exemplo, materiais educacionais de emergência enfatizam que os operadores devem confirmar o endereço, telefone e natureza do incidente antes de coletar outros detalhes importantes【24261904927249†L96-L130】. Esses procedimentos garantem resposta rápida e segura ao emergente.

## Licença

Este projeto é fornecido para fins educativos e demonstração. Os assets gerados por IA neste repositório não retratam locais ou organizações reais.