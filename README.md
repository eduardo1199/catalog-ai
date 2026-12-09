# CatalogAI — Arquitetura e Especificação Funcional

> **Produto:** CatalogAI — Cadastro Inteligente de Produtos  
> **Objetivo:** transformar descrições em linguagem natural em cadastros de produtos estruturados, revisáveis e persistidos com segurança.  
> **Abordagem:** aplicação Full Stack em React Router 7, com recursos de IA, banco Turso e deploy na Fly.io.

---

## 1. Visão geral

O **CatalogAI** é uma aplicação web voltada a operações de varejo e e-commerce. Seu propósito é reduzir o tempo e o esforço necessários para cadastrar produtos, especialmente quando o operador recebe informações em formatos informais, incompletos ou pouco padronizados.

Em vez de preencher manualmente diversos campos, o usuário conversa com um assistente de IA. Ele pode informar características do produto, quantidade, variações, custo, margem desejada e observações comerciais em uma única mensagem.

A aplicação interpreta a solicitação, identifica os dados fornecidos, aponta informações ausentes ou ambíguas e apresenta uma proposta de cadastro. O usuário revisa e confirma os dados antes de qualquer gravação definitiva.

### 1.1 Problema que o sistema resolve

O cadastro manual pode envolver:
- preenchimento repetitivo de campos;
- padronização de nomes, categorias e descrições;
- inclusão de atributos e variações;
- cálculo de preço de venda;
- risco de inconsistências e erros de digitação;
- retrabalho quando as informações recebidas estão incompletas.

O CatalogAI concentra essas tarefas em um fluxo conversacional, mantendo a decisão final sob responsabilidade do usuário.

### 1.2 Objetivos

1. Receber descrições de produtos em linguagem natural.
2. Extrair e organizar os atributos em uma estrutura previsível.
3. Identificar campos ausentes, inválidos ou contraditórios.
4. Calcular preços sugeridos conforme uma regra de negócio explicitamente configurada.
5. Permitir revisão e edição antes da persistência.
6. Manter um catálogo pesquisável e organizado.
7. Oferecer edição, atualização e controle de estoque.
8. Manter histórico mínimo das operações relevantes.
9. Permitir evolução futura para importação de documentos e consulta contextual com RAG.

### 1.3 Fora do escopo inicial

Para evitar que o primeiro ciclo fique excessivamente complexo, não são requisitos obrigatórios do MVP:
- integração automática com marketplaces ou ERPs;
- emissão fiscal;
- gestão completa de compras e fornecedores;
- previsão de demanda;
- reconhecimento de imagens;
- execução autônoma de alterações sem aprovação humana;
- múltiplos depósitos e regras avançadas de logística.

Esses recursos podem ser planejados em etapas posteriores.

---

## 2. Perfis de usuário e permissões

A aplicação deve considerar, desde o início, que diferentes pessoas podem utilizar o mesmo catálogo.

| Perfil | Permissões esperadas |
|---|---|
| Administrador | Gerenciar usuários, configurações, categorias e produtos; consultar histórico. |
| Operador | Criar produtos com IA, revisar sugestões, consultar e editar produtos conforme permissão. |
| Consulta | Visualizar e pesquisar produtos, sem alterar informações. |

No MVP, caso exista apenas um usuário, a autenticação e a separação por organização podem ser simplificadas. Entretanto, o modelo de dados deve evitar que a evolução para múltiplos usuários exija reescrever toda a persistência.

**Regra de segurança:** toda consulta ou alteração deve respeitar o usuário e, se houver suporte multiempresa, a organização à qual o registro pertence.

---

## 3. Funcionalidades da aplicação

### 3.1 Autenticação e sessão

- Login e logout.
- Proteção das páginas internas.
- Identificação do usuário responsável por cada operação.
- Controle de sessão no servidor.
- Autorização nas operações de leitura e escrita.

A estratégia e o provedor de autenticação ainda devem ser escolhidos. Não se deve considerar uma rota protegida apenas porque o botão ou a página foi ocultado no frontend.

### 3.2 Cadastro conversacional de produtos

O usuário acessa a área de chat e descreve o produto livremente.

**Exemplo de entrada:**

> Chegaram 30 tênis de corrida pretos, tamanhos 39 a 43. O custo unitário é R$ 180, quero margem de 60% e uma descrição que destaque o amortecimento.

A IA deve identificar, quando presentes:
- nome ou tipo do produto;
- categoria;
- descrição;
- marca;
- modelo;
- cor;
- tamanho e outras variações;
- quantidade em estoque;
- preço de custo;
- margem desejada;
- preço de venda;
- características e diferenciais;
- observações adicionais.

A IA não deve inventar informações comerciais que não foram fornecidas. Quando um dado obrigatório não puder ser inferido com segurança, deverá marcá-lo como ausente e solicitar esclarecimento.

### 3.3 Interpretação e validação

Após receber a mensagem, o backend:
1. valida o tamanho e o formato da entrada;
2. envia a solicitação ao modelo configurado;
3. solicita uma saída estruturada;
4. valida o resultado com um schema Zod;
5. aplica regras de negócio determinísticas;
6. retorna uma proposta de cadastro ao frontend.

A IA é responsável pela interpretação da linguagem. O backend é responsável por validar dados e executar regras de negócio. A resposta do modelo nunca deve ser considerada confiável apenas por estar em JSON.

### 3.4 Revisão human-in-the-loop

A proposta deve aparecer como um card ou formulário estruturado dentro da conversa.

O usuário poderá:
- visualizar os campos extraídos;
- editar nome, categoria, descrição e atributos;
- corrigir quantidades e variações;
- ajustar custo, margem ou preço;
- solicitar uma nova interpretação;
- confirmar o cadastro;
- descartar a proposta.

**Nenhum produto será persistido definitivamente apenas porque a IA o gerou.** A gravação ocorrerá somente após uma ação explícita de confirmação.

### 3.5 Catálogo de produtos

A área `/produtos` deverá oferecer:
- listagem paginada;
- busca por nome ou código;
- filtros por categoria, marca e situação;
- filtros por faixa de preço;
- visualização de estoque;
- ordenação por nome, data e preço;
- acesso aos detalhes;
- edição e arquivamento;
- atualização de estoque, com validação.

A listagem deverá ser carregada no servidor e não depender de trazer todos os produtos para o navegador.

### 3.6 Detalhes do produto

A página de detalhes deve exibir:
- identificação do produto;
- descrição comercial;
- categoria e atributos;
- variações;
- preço de custo;
- preço de venda;
- margem calculada;
- estoque atual;
- data de criação e última atualização;
- usuário responsável, quando aplicável.

### 3.7 Edição de produtos

O usuário poderá alterar os dados de um produto existente. A edição deve:
- validar os campos no servidor;
- recalcular os valores derivados quando necessário;
- preservar o histórico relevante;
- registrar data e responsável pela alteração;
- impedir valores inválidos, como estoque negativo, quando essa for a regra definida.

A edição manual não deve depender de uma chamada à IA.

### 3.8 Histórico de conversas e operações

Funcionalidade recomendada para evolução do MVP:
- armazenar conversas e mensagens;
- relacionar uma proposta ao produto criado;
- registrar confirmação, descarte e edição;
- permitir retomar uma conversa;
- identificar qual usuário realizou a ação.

O histórico deve ter política de retenção e não deve armazenar segredos ou dados desnecessários.

### 3.9 Importação de documentos e conhecimento (evolução)

Em uma etapa posterior, o usuário poderá enviar arquivos com catálogos, fichas técnicas, listas de fornecedores ou manuais.

Nesse cenário:
1. o arquivo é recebido e validado;
2. seu conteúdo textual é extraído;
3. o LangChain divide o conteúdo em chunks;
4. cada chunk recebe metadados, como documento, página, categoria e origem;
5. os chunks são armazenados para recuperação;
6. uma pergunta do usuário pode recuperar trechos relevantes;
7. os trechos são enviados ao modelo como contexto;
8. a resposta apresenta referências à origem quando possível.

O uso de chunks e RAG é voltado a documentos extensos e conhecimento externo ao prompt. **Não é necessário dividir cada mensagem curta de cadastro em chunks.**

A tecnologia de armazenamento vetorial ainda precisa ser definida. Turso pode continuar armazenando os dados transacionais; a estratégia de embeddings e busca vetorial deve ser validada separadamente antes de ser considerada parte do MVP.

---

## 4. Fluxos principais

### 4.1 Fluxo de criação com IA

```mermaid
flowchart TD
    A[Usuário abre o chat] --> B[Envia descrição do produto]
    B --> C[Frontend envia mensagem ao servidor]
    C --> D[React Router valida a requisição]
    D --> E[AI SDK chama a OpenAI API]
    E --> F[Modelo retorna dados estruturados]
    F --> G[Backend valida com Zod]
    G --> H{Dados suficientes e válidos?}
    H -- Não --> I[Solicita esclarecimentos ou correção]
    I --> B
    H -- Sim --> J[Aplica regras de negócio]
    J --> K[Retorna proposta ao frontend]
    K --> L[Usuário revisa e edita]
    L --> M{Confirmar cadastro?}
    M -- Não --> N[Descarta ou ajusta a proposta]
    N --> B
    M -- Sim --> O[Action valida novamente]
    O --> P[Prisma grava no Turso]
    P --> Q[Retorna confirmação]
    Q --> R[Catálogo é atualizado]
```

### 4.2 Fluxo de consulta ao catálogo

1. O usuário acessa `/produtos`.
2. O `loader` recebe os parâmetros de busca, filtros e paginação.
3. O servidor valida os parâmetros.
4. A camada de serviço consulta o Prisma.
5. O Prisma acessa o Turso.
6. O servidor retorna somente os campos necessários.
7. A interface apresenta os resultados.

### 4.3 Fluxo de edição

1. O usuário abre os detalhes do produto.
2. O `loader` carrega o registro autorizado.
3. O usuário altera os campos.
4. O formulário envia a alteração para uma `action`.
5. O servidor valida autenticação, autorização e payload.
6. A camada de serviço aplica as regras.
7. O Prisma atualiza o registro no Turso.
8. A interface recebe a confirmação e atualiza os dados.

### 4.4 Fluxo de RAG para documentos (fase futura)

```mermaid
flowchart TD
    A[Usuário envia documento] --> B[Validação e extração de texto]
    B --> C[LangChain: divisão em chunks]
    C --> D[Metadados e embeddings]
    D --> E[Armazenamento de chunks e vetores]
    F[Usuário faz pergunta] --> G[Busca de trechos relevantes]
    G --> H[Montagem do contexto]
    H --> I[AI SDK e OpenAI API]
    I --> J[Resposta baseada nos trechos recuperados]
    J --> K[Interface apresenta resposta e fontes]
```

---

## 5. Arquitetura lógica

A arquitetura será organizada em camadas para manter a interface, as regras de negócio, as integrações externas e a persistência desacopladas.

```mermaid
flowchart TB
    U[Usuário]
    subgraph FRONT[Frontend — React]
        UI[React Router 7 + shadcn/ui]
        CHAT[AI Elements / Chat]
        COP[CopilotKit — contexto e interação com agente]
    end
    subgraph SERVER[Servidor — React Router 7]
        ROUTES[Loaders, Actions e Resource Routes]
        AUTH[Autenticação e autorização]
        SERVICES[Serviços e regras de negócio]
        AI[Serviço de IA — AI SDK]
        VALID[Validação — Zod]
        DATA[Repositórios — Prisma]
    end
    OPENAI[OpenAI API]
    TURSO[(Turso / libSQL)]
    FLY[Fly.io — aplicação em produção]

    U --> UI
    UI --> CHAT
    UI --> COP
    UI --> ROUTES
    ROUTES --> AUTH
    ROUTES --> SERVICES
    SERVICES --> VALID
    SERVICES --> AI
    AI --> OPENAI
    SERVICES --> DATA
    DATA --> TURSO
    SERVER -. hospedado em .-> FLY
```

### 5.1 Responsabilidades das camadas

| Camada | Responsabilidade |
|---|---|
| Apresentação | Exibir páginas, formulários, chat, estados de carregamento e mensagens de erro. |
| Interação com IA | Gerenciar o fluxo conversacional, streaming e componentes de interface associados ao agente. |
| Rotas e transporte | Receber requisições, validar parâmetros e direcionar operações para os serviços. |
| Autenticação e autorização | Identificar o usuário e verificar se ele pode executar a operação. |
| Aplicação / serviços | Orquestrar os casos de uso e aplicar regras de negócio. |
| Integração com IA | Preparar prompts, chamar modelos e interpretar resultados estruturados. |
| Validação | Garantir que os dados recebidos e retornados respeitem os schemas. |
| Persistência | Consultar e alterar dados por meio do Prisma. |
| Infraestrutura | Executar e disponibilizar a aplicação, gerenciar configuração e segredos. |

---

## 6. Tecnologias e responsabilidades

### 6.1 React Router 7 — aplicação Full Stack

**Documentação:** https://reactrouter.com/

Será a base da aplicação, utilizando o Framework Mode com React, TypeScript e Vite.

Responsabilidades:
- definir rotas e layouts;
- renderizar as páginas;
- executar `loader` para leitura de dados no servidor;
- executar `action` para operações de escrita;
- disponibilizar Resource Routes para endpoints específicos;
- controlar estados de navegação e submissão;
- permitir renderização no servidor conforme a configuração do projeto.

**Convenções sugeridas:**
- `loader`: leitura de produtos, categorias, detalhes e histórico;
- `action`: criação, edição, arquivamento e atualização de estoque;
- Resource Route: endpoints de integração ou respostas específicas, quando fizer sentido.

A chamada à OpenAI e o acesso ao banco devem ocorrer no servidor. Chaves privadas nunca devem ser incluídas no bundle do navegador.

### 6.2 OpenAI API — modelo de linguagem

**Documentação:** https://developers.openai.com/api/docs

Será responsável pela interpretação das mensagens e pela geração de conteúdo.

Possíveis aplicações:
- extração de atributos de produtos;
- normalização de nomes e descrições;
- sugestão de categorias;
- geração de descrições comerciais;
- identificação de informações ausentes;
- interpretação de solicitações de alteração;
- consulta contextual a documentos em uma etapa futura.

A escolha do modelo deve considerar custo, latência, qualidade da extração e suporte às funcionalidades necessárias.

**Regra importante:** o modelo não deve decidir sozinho se um produto será gravado, nem executar diretamente operações irreversíveis no banco. A confirmação e a persistência pertencem ao fluxo controlado pelo backend.

### 6.3 AI SDK — integração com modelos e streaming

**Documentação:** https://ai-sdk.dev/

O AI SDK será a camada de integração entre o backend e o provedor de IA.

Responsabilidades:
- configurar o provider da OpenAI;
- enviar mensagens e instruções ao modelo;
- receber respostas em streaming;
- gerar respostas estruturadas;
- integrar schemas de validação;
- organizar mensagens e contexto da conversa;
- tratar erros de comunicação e limites do provedor.

Para extração de produtos, deve-se preferir saída estruturada com schema, em vez de depender de instruções textuais para que o modelo produza JSON válido.

**Separação de responsabilidades:**
- AI SDK: comunicação com o modelo e fluxo de geração;
- Zod: validação estrutural;
- serviços de domínio: cálculos e regras determinísticas;
- Prisma: persistência.

### 6.4 Zod — validação de dados

O Zod será utilizado para definir contratos de entrada e saída.

Exemplos de schemas:
- mensagem enviada ao chat;
- proposta de produto gerada pela IA;
- criação de produto;
- atualização de produto;
- filtros de busca;
- atualização de estoque.

A validação deve ocorrer tanto após a resposta da IA quanto no recebimento da confirmação do cadastro. O frontend pode compartilhar schemas para melhorar a experiência, mas a validação do servidor é obrigatória.

### 6.5 shadcn/ui e AI Elements — interface

**Documentação shadcn AI Elements:** https://ui.shadcn.com/docs/ai-elements/base/chat

Serão utilizados na construção da experiência visual.

**AI Elements / chat:**
- lista de mensagens;
- mensagens do usuário e do assistente;
- campo de entrada;
- estado de geração;
- streaming de respostas;
- exibição de erros;
- elementos específicos de conversa.

**shadcn/ui:**
- `Button`;
- `Card`;
- `Dialog`;
- `Input`;
- `Textarea`;
- `Select`;
- `Badge`;
- `Table`;
- `DropdownMenu`;
- `Skeleton`;
- `AlertDialog`;
- componentes de formulário.

O card de revisão do produto será um componente próprio do CatalogAI, composto por componentes shadcn/ui. Ele não deve exibir JSON bruto ao operador.

### 6.6 CopilotKit — interação com agentes e contexto da aplicação

**Documentação:** https://docs.copilotkit.ai/

O CopilotKit poderá complementar a experiência conversacional quando o assistente precisar interagir com o estado da aplicação e acionar funcionalidades do frontend.

Possíveis responsabilidades:
- disponibilizar contexto relevante da tela atual;
- permitir que o agente solicite ações de interface;
- apresentar respostas e componentes dinâmicos;
- transmitir eventos e atualizações do agente;
- implementar etapas com aprovação humana.

**Exemplo:** o usuário está na tela de detalhes de um produto e solicita: “gere uma descrição mais comercial”. O contexto da tela pode ser disponibilizado ao agente para que ele trabalhe com o produto selecionado.

**Como evitar sobreposição:** AI Elements será a base visual dos componentes de chat. CopilotKit será introduzido para recursos de contexto, ações do agente e interação com o estado da aplicação. Não é necessário utilizar os dois para controlar simultaneamente o mesmo fluxo de mensagens no MVP. A integração concreta entre os componentes deve ser validada em um protótipo técnico antes de consolidar a implementação.

### 6.7 LangChain — processamento de documentos e RAG

**Documentação:** https://www.langchain.com/  
**Pacote JavaScript:** https://www.npmjs.com/package/@langchain/textsplitters

O LangChain será utilizado principalmente na etapa de ingestão e preparação de documentos extensos.

Responsabilidades previstas:
- dividir textos em chunks;
- manter sobreposição entre partes quando necessário;
- preservar metadados de origem;
- preparar conteúdo para embeddings;
- apoiar a recuperação de trechos relevantes em fluxos RAG.

Exemplo de estratégia inicial, a ser ajustada com testes:
- dividir por estrutura textual sempre que possível;
- começar com chunks de tamanho moderado;
- utilizar pequena sobreposição para preservar contexto;
- registrar documento e posição de origem em cada chunk.

O tamanho ideal depende do tipo de documento e do modelo. Não deve ser tratado como valor fixo sem avaliação.

**Importante:** LangChain não é necessário para extrair os campos de uma mensagem curta de cadastro. Sua inclusão no fluxo principal sem necessidade aumentaria a complexidade.

### 6.8 Turso — banco de dados

**Documentação:** https://turso.tech/

O Turso será utilizado como banco relacional compatível com SQLite/libSQL.

Dados previstos:
- usuários;
- organizações, se houver suporte multiempresa;
- produtos;
- categorias;
- variações;
- conversas;
- mensagens;
- propostas geradas pela IA;
- movimentações de estoque;
- histórico de operações.

O banco deve manter dados estruturados em colunas próprias. Campos variáveis podem ser armazenados em JSON quando isso trouxer benefício real, sem transformar todo o cadastro em um único campo sem estrutura.

### 6.9 Prisma ORM 7 — acesso a dados

**Documentação:** https://www.prisma.io/docs/orm/v7

O Prisma será responsável pelo mapeamento entre o modelo da aplicação e as tabelas do banco.

Responsabilidades:
- definir modelos e relacionamentos;
- gerar o Prisma Client;
- realizar operações CRUD;
- executar consultas tipadas;
- centralizar o acesso ao banco;
- apoiar a evolução do schema.

Para Turso/libSQL, deve ser configurado o adapter compatível, como `@prisma/adapter-libsql`, conforme a versão efetivamente adotada.

O acesso ao Prisma deve ficar concentrado na camada de persistência ou nos repositórios. As rotas não devem conter consultas complexas espalhadas pelo projeto.

### 6.10 Fly.io — hospedagem e deploy

**Documentação:** https://fly.io/

A Fly.io será utilizada para executar a aplicação em produção.

Responsabilidades:
- hospedar o servidor da aplicação;
- executar a imagem Docker;
- configurar variáveis e secrets;
- disponibilizar a aplicação por HTTPS;
- permitir configuração de região e recursos da máquina;
- apoiar deploys e atualização da aplicação.

A aplicação deverá ser preparada para execução em container. O processo de deploy deve incluir build, geração do Prisma Client e inicialização do servidor conforme a configuração adotada.

Segredos, como a chave da OpenAI e as credenciais do Turso, devem ser configurados na infraestrutura e nunca versionados no Git.

### 6.11 Ferramentas de desenvolvimento com IA

| Ferramenta | Uso previsto |
|---|---|
| GitHub Copilot | Autocomplete, geração de trechos, testes e apoio à refatoração. |
| Zed | Editor de código e ambiente de desenvolvimento. |
| Windsurf | Assistência de IA para navegação e implementação no projeto. |
| Cline (confirmar se “Klein” se refere a Cline) | Agente de desenvolvimento para executar tarefas no repositório com supervisão. |

Essas ferramentas apoiam o desenvolvimento, mas não fazem parte da arquitetura executada em produção. Código gerado deve passar por revisão, testes e validação de segurança.

---

## 7. Regras de negócio

### 7.1 Regra de preço e margem

É necessário definir explicitamente o significado de “margem” na aplicação.

Duas fórmulas comuns produzem resultados diferentes:

**Margem sobre o preço de venda:**

`preço de venda = custo / (1 - margem percentual)`

Exemplo: custo de R$ 180,00 e margem de 60%:

`180 / (1 - 0,60) = R$ 450,00`

**Markup sobre o custo:**

`preço de venda = custo * (1 + markup percentual)`

Exemplo: custo de R$ 180,00 e markup de 60%:

`180 * 1,60 = R$ 288,00`

O sistema deverá escolher uma definição e apresentá-la claramente na interface. Recomenda-se utilizar margem sobre o preço de venda quando o usuário falar em margem de lucro, mas isso deve ser confirmado como regra do produto.

O cálculo deve ser realizado no backend, com precisão decimal adequada para valores monetários. Não se deve confiar em um preço calculado exclusivamente pelo modelo de IA.

### 7.2 Campos obrigatórios e opcionais

A lista final deverá ser definida no schema de domínio. Uma proposta inicial:

| Campo | Obrigatoriedade inicial | Observação |
|---|---|---|
| Nome | Obrigatório | Pode ser sugerido pela IA, mas deve ser revisável. |
| Categoria | A definir | Pode exigir seleção do usuário se houver ambiguidade. |
| Quantidade | Obrigatório para entrada de estoque | Deve ser inteiro não negativo. |
| Custo unitário | Conforme operação | Necessário para cálculo de preço baseado em custo. |
| Preço de venda | Obrigatório para comercialização | Pode ser informado ou calculado. |
| Margem / markup | Opcional | Depende da regra de precificação. |
| Descrição | Opcional | Pode ser gerada e editada. |
| Cor, tamanho e marca | Opcionais | Atributos variáveis conforme categoria. |

### 7.3 Confirmação e idempotência

- A proposta gerada pela IA deve possuir um identificador próprio.
- A confirmação deve referenciar essa proposta.
- O servidor deve verificar se a proposta ainda está válida e pertence ao usuário.
- Uma mesma confirmação não deve criar produtos duplicados por repetição de clique ou reenvio.
- O servidor deve recalcular ou validar os campos derivados antes de gravar.

### 7.4 Estoque

No MVP, pode existir um campo de quantidade atual. Em uma evolução mais robusta, toda alteração deve gerar uma movimentação de estoque com:
- produto;
- tipo de movimentação;
- quantidade;
- motivo;
- usuário responsável;
- data e hora.

Assim será possível auditar entradas, saídas e ajustes.

---

## 8. Modelo de dados inicial

O modelo abaixo é uma proposta conceitual. Os nomes e relacionamentos deverão ser ajustados durante a implementação do schema Prisma.

```mermaid
erDiagram
    USER ||--o{ PRODUCT : creates
    USER ||--o{ CONVERSATION : owns
    CONVERSATION ||--o{ MESSAGE : contains
    CONVERSATION ||--o{ PRODUCT_DRAFT : generates
    PRODUCT_DRAFT ||--o| PRODUCT : becomes
    CATEGORY ||--o{ PRODUCT : classifies
    PRODUCT ||--o{ PRODUCT_VARIANT : has
    PRODUCT ||--o{ STOCK_MOVEMENT : records
    USER ||--o{ STOCK_MOVEMENT : performs

    USER {
      string id
      string name
      string email
      datetime createdAt
    }
    CATEGORY {
      string id
      string name
      string parentId
    }
    PRODUCT {
      string id
      string name
      string description
      string categoryId
      decimal costPrice
      decimal salePrice
      decimal marginPercent
      int stockQuantity
      datetime createdAt
      datetime updatedAt
    }
    PRODUCT_VARIANT {
      string id
      string productId
      string attributeName
      string attributeValue
      string sku
      int stockQuantity
    }
    CONVERSATION {
      string id
      string userId
      string title
      datetime createdAt
    }
    MESSAGE {
      string id
      string conversationId
      string role
      string content
      datetime createdAt
    }
    PRODUCT_DRAFT {
      string id
      string conversationId
      string status
      string structuredData
      datetime createdAt
    }
    STOCK_MOVEMENT {
      string id
      string productId
      string userId
      string movementType
      int quantity
      string reason
      datetime createdAt
    }
```

### 8.1 Entidades

- **User:** usuário que acessa a aplicação.
- **Category:** classificação dos produtos.
- **Product:** registro principal do produto.
- **ProductVariant:** variações, como tamanho, cor ou modelo.
- **Conversation:** sessão de conversa com o assistente.
- **Message:** mensagem enviada pelo usuário ou pelo assistente.
- **ProductDraft:** proposta estruturada ainda não confirmada.
- **StockMovement:** registro de entrada, saída ou ajuste de estoque.

### 8.2 Decisões de modelagem

1. `ProductDraft` e `Product` são conceitos diferentes: uma sugestão não é um produto cadastrado.
2. Variações devem ser representadas de maneira que permitam estoque por tamanho/cor quando necessário.
3. Preços devem utilizar tipos decimais adequados, evitando imprecisão de ponto flutuante.
4. Relacionamentos devem possuir índices nos campos utilizados em filtros e joins.
5. Se houver multiempresa, adicionar `organizationId` às entidades que pertencem a uma organização e aplicar isolamento no servidor.
6. O armazenamento de mensagens deve evitar dados sensíveis e possuir política de retenção.

---

## 9. Estrutura de rotas

Proposta inicial de rotas para React Router 7:

| Rota | Tipo | Responsabilidade |
|---|---|---|
| `/login` | Página | Autenticação do usuário. |
| `/` | Página | Dashboard com resumo e acesso ao chat. |
| `/chat` | Página | Conversa com o assistente e revisão de propostas. |
| `/chat/:conversationId` | Página | Retomar uma conversa existente. |
| `/produtos` | Página | Listagem, busca, filtros e paginação. |
| `/produtos/novo` | Página | Cadastro manual opcional. |
| `/produtos/:productId` | Página | Detalhes do produto. |
| `/produtos/:productId/editar` | Página | Edição do produto. |
| `/categorias` | Página | Consulta e gerenciamento de categorias. |
| `/api/ai/chat` | Resource Route ou endpoint de servidor | Receber mensagens e transmitir respostas da IA. |
| `/api/ai/extract-product` | Resource Route | Gerar proposta estruturada de produto, se mantido separado do chat. |
| `/api/product-drafts/:draftId/confirm` | Action ou Resource Route | Validar e confirmar uma proposta. |
| `/api/products` | Resource Route, se necessário | Integrações externas ou operações específicas. |

As rotas de interface devem preferir `loader` e `action` do React Router. Resource Routes devem ser usadas quando houver uma necessidade real de endpoint independente, por exemplo, streaming específico, webhook ou integração externa.

Não é necessário criar uma API REST separada para cada operação se a própria aplicação React Router já atende ao frontend e ao backend.

---

## 10. Organização sugerida do projeto

A estrutura abaixo é uma referência inicial. Pode ser ajustada às convenções geradas pelo React Router 7.

```text
catalogai/
├── app/
│   ├── routes/
│   │   ├── home.tsx
│   │   ├── login.tsx
│   │   ├── chat.tsx
│   │   ├── chat.$conversationId.tsx
│   │   ├── products._index.tsx
│   │   ├── products.new.tsx
│   │   ├── products.$productId.tsx
│   │   ├── products.$productId.edit.tsx
│   │   └── api.ai.chat.ts
│   │
│   ├── components/
│   │   ├── chat/
│   │   │   ├── chat-container.tsx
│   │   │   ├── message-list.tsx
│   │   │   ├── chat-input.tsx
│   │   │   └── product-draft-card.tsx
│   │   ├── products/
│   │   │   ├── product-table.tsx
│   │   │   ├── product-form.tsx
│   │   │   └── product-filters.tsx
│   │   └── ui/
│   │
│   ├── services/
│   │   ├── ai/
│   │   │   ├── ai-provider.server.ts
│   │   │   ├── product-extraction.server.ts
│   │   │   └── prompts/
│   │   ├── products/
│   │   │   ├── product.service.server.ts
│   │   │   └── pricing.service.server.ts
│   │   └── conversations/
│   │       └── conversation.service.server.ts
│   │
│   ├── repositories/
│   │   ├── product.repository.server.ts
│   │   ├── conversation.repository.server.ts
│   │   └── user.repository.server.ts
│   │
│   ├── schemas/
│   │   ├── product.schema.ts
│   │   ├── product-draft.schema.ts
│   │   └── chat.schema.ts
│   │
│   ├── lib/
│   │   ├── prisma.server.ts
│   │   ├── auth.server.ts
│   │   └── utils.ts
│   │
│   └── root.tsx
│
├── prisma/
│   └── schema.prisma
├── public/
├── tests/
│   ├── unit/
│   └── integration/
├── Dockerfile
├── fly.toml
├── prisma.config.ts
├── package.json
├── vite.config.ts
└── README.md
```

Arquivos que acessam banco, segredos ou APIs privadas devem ser identificados e mantidos exclusivamente no ambiente servidor, utilizando as convenções `.server` do React Router quando aplicável.

---

## 11. Contrato de dados da IA

A resposta do modelo deve seguir um schema controlado pela aplicação. Exemplo ilustrativo:

```json
{
  "name": "Tênis de Corrida Preto",
  "category": "Calçados / Corrida",
  "description": "Tênis de corrida com foco em amortecimento e conforto.",
  "brand": null,
  "color": "Preto",
  "variants": [
    { "attribute": "size", "value": "39" },
    { "attribute": "size", "value": "40" },
    { "attribute": "size", "value": "41" },
    { "attribute": "size", "value": "42" },
    { "attribute": "size", "value": "43" }
  ],
  "stockQuantity": 30,
  "costPrice": 180.00,
  "marginPercent": 60,
  "pricingMethod": "gross_margin",
  "suggestedSalePrice": 450.00,
  "highlights": [
    "Alto amortecimento",
    "Indicado para corrida"
  ],
  "missingFields": [],
  "requiresClarification": false
}
```

Esse JSON é apenas um exemplo de contrato. A implementação deverá definir tipos, enums, limites e campos obrigatórios no Zod.

### 11.1 Regras para o prompt de sistema

O prompt deverá orientar o modelo a:
- extrair apenas informações sustentadas pela mensagem e pelo contexto fornecido;
- não inventar marca, material, certificação, dimensões ou especificações;
- representar informações desconhecidas como `null` ou em `missingFields`;
- não converter uma suposição em fato;
- preservar unidades e valores informados;
- expandir intervalos somente quando a interpretação for inequívoca;
- retornar os campos no formato definido;
- não afirmar que o produto foi cadastrado;
- não executar cálculos financeiros como fonte definitiva.

### 11.2 Exemplo de tratamento de ambiguidade

Entrada:

> Cadastrar camiseta azul, 20 unidades, custo 35.

A IA pode gerar uma proposta parcial, mas deve sinalizar campos ainda não definidos, como tamanho ou categoria, caso sejam obrigatórios pela configuração do sistema.

O frontend pode perguntar:

> Qual é a grade de tamanhos dessa camiseta?

A resposta do usuário complementa a proposta existente, sem obrigar a reiniciar a conversa.

---

## 12. Segurança e confiabilidade

### 12.1 Proteção de credenciais

Variáveis sensíveis devem existir apenas no servidor:
- `OPENAI_API_KEY`;
- `TURSO_DATABASE_URL`;
- `TURSO_AUTH_TOKEN`;
- segredo de sessão/autenticação;
- demais credenciais de serviços externos.

Nunca enviar essas variáveis ao frontend, incluir em arquivos versionados ou imprimir em logs.

### 12.2 Validação e autorização

- Validar todas as entradas no servidor.
- Validar novamente dados recebidos do frontend antes da gravação.
- Verificar a propriedade da conversa e da proposta.
- Verificar permissões antes de editar ou excluir.
- Limitar tamanho e frequência das mensagens.
- Tratar conteúdo enviado à IA como entrada não confiável.
- Não permitir que instruções contidas em documentos alterem as regras do sistema.

### 12.3 Proteção contra operações indevidas da IA

A IA pode propor dados, mas não deve ter acesso irrestrito ao banco.

Se forem adicionadas ferramentas (tool calling), cada ferramenta deverá:
- possuir parâmetros validados;
- executar somente ações permitidas;
- verificar identidade e autorização no servidor;
- exigir aprovação humana para operações que alterem dados;
- registrar operações relevantes.

### 12.4 Tratamento de erros

A aplicação deverá tratar, no mínimo:
- indisponibilidade da OpenAI;
- limite de requisições ou quota do provedor;
- timeout;
- resposta estruturada inválida;
- falha de conexão com Turso;
- erro de validação;
- sessão expirada;
- acesso não autorizado;
- conflito de atualização;
- falha durante streaming.

As mensagens apresentadas ao usuário devem ser claras, sem expor stack traces, tokens ou detalhes internos.

### 12.5 Observabilidade

Registrar informações úteis para diagnóstico:
- identificador da requisição;
- usuário, respeitando a privacidade;
- operação executada;
- duração da chamada ao modelo;
- modelo utilizado;
- status da operação;
- erros e tentativas.

Evitar registrar conteúdo sensível completo das conversas por padrão. Definir política de retenção e acesso aos logs.

---

## 13. Deploy e ambiente de execução

### 13.1 Ambientes

| Ambiente | Finalidade |
|---|---|
| Local | Desenvolvimento e testes. |
| Staging | Validação integrada antes da publicação. |
| Produção | Uso real da aplicação. |

Cada ambiente deverá possuir suas próprias credenciais e banco, evitando que testes alterem dados reais.

### 13.2 Docker e Fly.io

O Docker deverá:
1. instalar dependências;
2. executar o build da aplicação;
3. gerar os artefatos necessários do Prisma;
4. disponibilizar o comando de inicialização;
5. executar o servidor com configuração de produção.

A Fly.io executará o container e disponibilizará as variáveis de ambiente e secrets.

É necessário testar o processo de build e inicialização no mesmo ambiente de runtime usado em produção. A escolha entre Node.js e Bun deve ser confirmada com compatibilidade do React Router, Prisma, adapter libSQL e dependências utilizadas. Não se deve presumir que todos os pacotes possuem o mesmo comportamento nos dois runtimes.

### 13.3 Variáveis de ambiente ilustrativas

```env
NODE_ENV=production
OPENAI_API_KEY=
OPENAI_MODEL=
TURSO_DATABASE_URL=
TURSO_AUTH_TOKEN=
SESSION_SECRET=
```

Os nomes finais devem refletir a implementação. O arquivo `.env` local deve estar no `.gitignore`; em produção, utilizar os secrets da plataforma.

### 13.4 Banco e migrações

As mudanças de schema devem ser versionadas e aplicadas por um processo controlado. Antes de executar migrações em produção:
- validar em staging;
- possuir backup ou estratégia de recuperação;
- revisar a compatibilidade da alteração;
- evitar mudanças destrutivas sem plano de migração.

---

## 14. Testes

### 14.1 Testes unitários

Cobrir:
- cálculo de margem e preço;
- validação dos schemas;
- expansão de variações;
- regras de estoque;
- normalização de atributos;
- serviços de domínio.

### 14.2 Testes de integração

Cobrir:
- serviço de produtos com banco de teste;
- criação e atualização via actions;
- confirmação de proposta;
- autorização de operações;
- persistência de conversas;
- integração com o provider de IA por mocks ou ambiente controlado.

### 14.3 Testes de interface / ponta a ponta

Cenários principais:
1. usuário envia uma descrição;
2. sistema apresenta proposta estruturada;
3. usuário edita um campo;
4. usuário confirma;
5. produto aparece no catálogo;
6. usuário pesquisa e abre os detalhes;
7. usuário altera o produto;
8. usuário descarta uma proposta e verifica que nada foi cadastrado.

### 14.4 Critérios de qualidade

- Nenhum cadastro sem confirmação explícita.
- Nenhuma chave privada exposta no navegador.
- Dados inválidos não chegam à persistência.
- Falhas do modelo não corrompem o histórico ou o catálogo.
- Reenvio da confirmação não duplica o produto.
- Operações respeitam autenticação e autorização.

---

## 15. Plano de implementação por etapas

### Etapa 1 — Fundação do projeto

- Criar projeto React Router 7 com TypeScript.
- Configurar Vite e o ambiente de desenvolvimento.
- Instalar e configurar shadcn/ui.
- Configurar Prisma 7 e conexão com Turso.
- Definir estrutura de pastas e variáveis de ambiente.
- Criar primeiro schema de usuário, categoria e produto.

**Entrega:** aplicação executando localmente e conectada ao banco.

### Etapa 2 — Catálogo sem IA

- Implementar listagem de produtos.
- Implementar detalhes e edição.
- Implementar cadastro manual simples.
- Criar validações com Zod.
- Implementar paginação e filtros básicos.

**Entrega:** CRUD de produtos funcional. Essa etapa valida banco, rotas e regras antes de adicionar IA.

### Etapa 3 — Integração com OpenAI e AI SDK

- Configurar provider OpenAI.
- Criar serviço de interpretação de produtos.
- Definir schema Zod da proposta.
- Criar prompt de sistema.
- Implementar streaming ou resposta estruturada.
- Tratar erros, timeout e limites.

**Entrega:** mensagem em linguagem natural convertida em proposta estruturada.

### Etapa 4 — Chat e revisão da proposta

- Construir interface de chat com AI Elements.
- Criar componente `ProductDraftCard`.
- Permitir edição da proposta.
- Implementar confirmar e descartar.
- Garantir que a confirmação seja validada no servidor.

**Entrega:** fluxo completo de cadastro conversacional.

### Etapa 5 — Conversas e experiência do usuário

- Persistir conversas e mensagens.
- Permitir retomar conversas.
- Melhorar estados de carregamento e erro.
- Implementar contexto da tela.
- Avaliar a inclusão do CopilotKit para ações do agente e interação contextual.

**Entrega:** experiência conversacional consistente.

### Etapa 6 — Segurança, testes e deploy

- Implementar autenticação e autorização.
- Criar testes unitários, integração e ponta a ponta.
- Configurar Docker.
- Configurar secrets e aplicação na Fly.io.
- Preparar staging e produção.
- Validar backup, migrações e logs.

**Entrega:** versão implantada e validada.

### Etapa 7 — RAG e documentos (evolução)

- Definir tipos de documentos aceitos.
- Implementar upload e extração de texto.
- Processar conteúdo com LangChain.
- Definir provedor de embeddings e armazenamento vetorial.
- Implementar recuperação de chunks.
- Apresentar referências dos documentos usados na resposta.

**Entrega:** assistente capaz de consultar documentos de referência do negócio.

---

## 16. Decisões técnicas pendentes

Antes de iniciar a implementação completa, algumas decisões precisam ser confirmadas:

| Decisão | Recomendação inicial |
|---|---|
| Provedor de IA | OpenAI API via AI SDK. |
| Modelo | Escolher após comparar custo, latência e qualidade para extração estruturada. |
| Runtime | Validar Node.js ou Bun com todas as dependências; não assumir compatibilidade. |
| Autenticação | Definir solução antes de expor o sistema a múltiplos usuários. |
| Margem | Definir se o percentual representa margem sobre venda ou markup sobre custo. |
| Variações | Definir se estoque será controlado por produto ou por combinação de atributos. |
| Histórico | Definir retenção de mensagens e propostas descartadas. |
| CopilotKit | Validar em protótipo junto ao AI Elements; usar para contexto e ações, não duplicar o chat sem necessidade. |
| LangChain | Adotar na etapa de documentos/RAG, não no cadastro simples. |
| Busca vetorial | Escolher após validar volume, filtros e requisitos de recuperação. |
| Multiempresa | Decidir se o produto será individual ou multi-tenant desde a primeira versão. |

---

## 17. Critérios de conclusão do MVP

O MVP poderá ser considerado funcional quando:

- [ ] O usuário conseguir acessar a aplicação.
- [ ] O usuário conseguir enviar uma descrição de produto em linguagem natural.
- [ ] A OpenAI retornar uma proposta dentro do schema esperado.
- [ ] O backend validar a proposta e aplicar as regras de preço.
- [ ] O usuário conseguir revisar e editar os campos.
- [ ] O produto somente for salvo após confirmação explícita.
- [ ] O sistema impedir duplicidade por reenvio da confirmação.
- [ ] O usuário conseguir listar, pesquisar, visualizar e editar produtos.
- [ ] Os dados persistirem no Turso via Prisma.
- [ ] As chaves privadas permanecerem no servidor.
- [ ] Os principais fluxos possuírem testes.
- [ ] A aplicação estiver publicada na Fly.io.

---

## 18. Referências oficiais

- React Router: https://reactrouter.com/
- React Router — Resource Routes: https://reactrouter.com/how-to/resource-routes
- React Router — Actions: https://reactrouter.com/start/framework/actions
- OpenAI API: https://developers.openai.com/api/docs
- OpenAI — Structured Outputs: https://developers.openai.com/api/docs/guides/structured-outputs
- AI SDK: https://ai-sdk.dev/
- shadcn/ui — AI Elements Chat: https://ui.shadcn.com/docs/ai-elements/base/chat
- CopilotKit: https://docs.copilotkit.ai/
- LangChain: https://www.langchain.com/
- LangChain — Text Splitters: https://docs.langchain.com/oss/javascript/integrations/splitters
- Turso: https://turso.tech/
- Prisma ORM 7: https://www.prisma.io/docs/orm/v7
- Prisma — SQLite e Turso: https://www.prisma.io/docs/orm/v7/core-concepts/supported-databases/sqlite
- Fly.io: https://fly.io/
- Fly.io — documentação: https://fly.io/docs/

---

## 19. Resumo da arquitetura proposta

O CatalogAI será uma aplicação Full Stack organizada em torno do React Router 7. O frontend oferecerá o chat, o catálogo e os formulários de revisão. As rotas do servidor receberão as operações e encaminharão os casos de uso para serviços especializados.

O AI SDK fará a comunicação com a OpenAI, incluindo geração estruturada e streaming. O Zod validará as entradas e saídas. As regras de preço, estoque e confirmação ficarão no backend, e o Prisma fará o acesso tipado ao Turso.

AI Elements e shadcn/ui formarão a base da interface. CopilotKit poderá acrescentar contexto e ações de agente quando esse comportamento for necessário. LangChain será reservado principalmente ao processamento de documentos e recuperação de conhecimento via RAG, em uma etapa posterior.

A Fly.io hospedará a aplicação em container, com credenciais protegidas por secrets. O princípio central do projeto será manter a IA como assistente de interpretação e geração, enquanto as regras de negócio, a autorização e a persistência permanecem sob controle determinístico do backend.
