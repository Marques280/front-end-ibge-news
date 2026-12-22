# IBGE News

Aplicativo desenvolvido com **React Native e Expo** para aproximar o público das informações oficiais do Instituto Brasileiro de Geografia e Estatística (IBGE). O app reúne notícias, indicadores e curiosidades sobre o Brasil e permite associar uma notícia escolhida à localização atual do dispositivo, salvando esse registro em um backend.

## Objetivo

Facilitar o acesso a conteúdos e dados oficiais do IBGE em uma interface móvel, além de permitir que o usuário organize registros de notícias vinculados a coordenadas geográficas.

## Funcionalidades

### Notícias e conteúdo do IBGE
- Consulta notícias na API de Notícias do IBGE.
- Exibe uma publicação em destaque, com título, data e introdução.
- Permite abrir os detalhes e acessar a publicação completa no site do IBGE.
- Atualização manual do conteúdo por gesto de atualização.
- Classificação temática automática das notícias em **Economia, Sociedade, Geociências, Meio ambiente** e **Geral**.
- Exploração de publicações por assunto.

### Brasil em números
- Consulta dados de regiões, estados e municípios pela API de Localidades do IBGE.
- Consulta a estimativa populacional pela API de Agregados do IBGE.
- Exibe curiosidades relacionadas à divisão regional, unidades da Federação e municípios.

### Registros com localização
- Solicita permissão de localização em primeiro plano quando o usuário pede para obter sua posição.
- Captura latitude e longitude do dispositivo.
- Associa as coordenadas a uma notícia selecionada.
- Salva e consulta registros por meio do backend.
- Permite pesquisar registros pelo título e pela data de publicação.
- Permite editar e excluir registros já salvos.

### Perfil e preferências
- Permite escolher uma foto da galeria, alterar ou remover a foto.
- Permite informar um nome de exibição durante a sessão.
- Exibe a quantidade de registros consultados no backend.
- Inclui alternância entre tema claro e escuro.

> **Observação sobre o perfil:** a foto é armazenada localmente com AsyncStorage. O nome informado no perfil é mantido apenas no estado da aplicação (não é persistido após o encerramento). O modo escuro também é controlado pelo estado da aplicação e volta ao padrão ao reiniciar.

## Tecnologias e dependências

| Tecnologia / biblioteca | Utilização |
|---|---|
| React Native | Construção da interface |
| Expo SDK 54 | Ambiente de desenvolvimento e execução |
| React 19 | Componentes e gerenciamento de estado |
| React Native Web | Execução da interface na web |
| React Navigation 7 | Navegação entre telas |
| Expo Location | Permissão e obtenção da localização |
| Expo Image Picker | Seleção de foto na galeria |
| AsyncStorage | Armazenamento local da foto de perfil |
| Fetch API | Comunicação com APIs externas e backend |
| API de Notícias do IBGE | Consulta de notícias |
| API de Localidades do IBGE | Consulta de regiões, estados e municípios |
| API de Agregados do IBGE | Consulta de estimativa populacional |
| Backend próprio | Persistência e gerenciamento dos registros |

## Estrutura do projeto

```text
front-end-ibge-news/
├── App.js
├── app.json
├── package.json
├── README.md
└── src/
    └── config.js
```

A navegação, as telas, os componentes visuais e as chamadas de API estão atualmente concentrados em `App.js`. O endereço do backend é configurado em `src/config.js`.

## Requisitos

- Node.js e npm.
- Conexão com a internet.
- Expo Go compatível com o SDK do projeto ou um ambiente de emulador/dispositivo configurado.
- Backend do IBGE News disponível para utilizar as funções de criação, consulta, edição e exclusão de registros.

## Instalação e execução

1. Clone o repositório:

   ```bash
   git clone https://github.com/Marques280/front-end-ibge-new.git
   ```

2. Entre na pasta do projeto:

   ```bash
   cd front-end-ibge-new
   ```

3. Instale as dependências:

   ```bash
   npm install
   ```

4. Inicie o Expo:

   ```bash
   npx expo start
   ```

5. Abra o projeto pelo Expo Go, emulador Android/iOS ou ambiente web compatível.

Para executar diretamente em uma plataforma:

```bash
npm run android
npm run ios
npm run web
```

Para gerar a exportação web configurada no projeto:

```bash
npm run build
```

## Configuração do backend

O endereço do backend está definido em `src/config.js`:

```js
export const API_URL = 'https://back-end-ibge-news-production.up.railway.app';
```

Se o backend for publicado em outro endereço, atualize essa constante. O frontend utiliza a URL configurada para acessar os endpoints de registros.

### Endpoints utilizados pelo frontend

| Método | Endpoint | Finalidade |
|---|---|---|
| `GET` | `/registros` | Listar registros salvos |
| `POST` | `/registros` | Criar registro com dados da notícia e coordenadas |
| `PUT` | `/registros/:id` | Atualizar um registro |
| `DELETE` | `/registros/:id` | Excluir um registro |

O envio de um novo registro utiliza os campos `noticiaId`, `titulo`, `dataPublicacao`, `latitude` e `longitude`.

## APIs públicas do IBGE

O aplicativo consulta diretamente os serviços públicos do IBGE:

### Notícias

```text
https://servicodados.ibge.gov.br/api/v3/noticias/?qtd=100&page=1&tipo=noticia
```

A aplicação lê o array `items` da resposta. Os campos utilizados na interface incluem `id`, `titulo`, `introducao`, `data_publicacao` e `link`.

### Localidades

```text
https://servicodados.ibge.gov.br/api/v1/localidades/regioes
https://servicodados.ibge.gov.br/api/v1/localidades/estados
https://servicodados.ibge.gov.br/api/v1/localidades/municipios
```

### Estimativa populacional

```text
https://servicodados.ibge.gov.br/api/v3/agregados/6579/periodos/-1/variaveis/9324?localidades=N1[all]
```

A aplicação identifica o período mais recente disponível na série retornada pela API.

## Telas e navegação

- **Notícias / Início:** publicação em destaque, dados do Brasil, curiosidades e exploração por assunto.
- **Detalhes:** informações da notícia selecionada, acesso à publicação original e opção de associá-la à localização.
- **Localização:** obtenção de coordenadas e envio do registro ao backend.
- **Registros / Salvos:** listagem, filtros por título e data, edição e exclusão.
- **Perfil:** foto, nome de exibição, quantidade de registros e preferência de tema claro/escuro.

## Permissões e privacidade

O aplicativo solicita acesso à localização em primeiro plano e acesso à galeria quando o usuário escolhe adicionar uma foto de perfil. A localização é obtida sob demanda, após a ação do usuário e a concessão da permissão; o código não implementa rastreamento contínuo em segundo plano.

As coordenadas são enviadas ao backend somente no fluxo de associação de uma notícia à localização. A foto selecionada é guardada localmente pelo AsyncStorage. Antes de disponibilizar o serviço publicamente, é importante informar ao usuário como esses dados são utilizados e protegidos.

## Teste do fluxo principal

1. Inicie o aplicativo com `npx expo start`.
2. Acesse a tela inicial e aguarde o carregamento das notícias e dos indicadores.
3. Abra uma notícia e consulte seus detalhes.
4. Selecione **Associar à minha localização**.
5. Solicite a localização e conceda a permissão ao aplicativo.
6. Com as coordenadas disponíveis, selecione **Salvar notícia e localização**.
7. Acesse **Salvos** para consultar, filtrar, editar ou excluir o registro.

As operações de registros dependem de o backend estar acessível e configurado corretamente em `src/config.js`.

## Scripts disponíveis

| Comando | Ação |
|---|---|
| `npm start` | Inicia o Expo |
| `npm run android` | Inicia o Expo direcionado ao Android |
| `npm run ios` | Inicia o Expo direcionado ao iOS |
| `npm run web` | Inicia a versão web |
| `npm run build` | Executa `expo export --platform web` |

## Referências

- [API de Notícias do IBGE](https://servicodados.ibge.gov.br/api/docs/noticias?versao=3)
- [API de Localidades do IBGE](https://servicodados.ibge.gov.br/api/docs/localidades)
- [API de Agregados do IBGE](https://servicodados.ibge.gov.br/api/docs/agregados?versao=3)
- [Documentação do React Native](https://reactnative.dev/docs/getting-started)
- [Documentação do Expo](https://docs.expo.dev/)
- [Expo Location](https://docs.expo.dev/versions/latest/sdk/location/)
- [Expo Image Picker](https://docs.expo.dev/versions/latest/sdk/imagepicker/)
- [React Navigation](https://reactnavigation.org/docs/getting-started/)

---

**Projeto:** IBGE News  
**Módulo:** Frontend  
**Finalidade:** Aplicação acadêmica para consulta de informações oficiais do IBGE e associação de notícias a registros geográficos.
