# IBGE News | Frontend React Native

Aplicativo móvel acadêmico desenvolvido em **React Native com Expo** para consultar notícias oficiais do IBGE, exibir detalhes, obter a localização atual do dispositivo mediante permissão e associar uma notícia selecionada às coordenadas geográficas. Os registros são enviados a um backend separado e podem ser consultados no próprio aplicativo.

> **Escopo:** este README documenta somente o frontend, localizado na pasta `mobile/`. O backend Node.js/Express com SQLite é necessário para salvar e listar registros.

## 1. Funcionalidades

- **Notícias:** consulta à API de Notícias do IBGE e listagem de títulos, datas e introduções.
- **Detalhes:** exibição das informações da notícia e link para a publicação completa.
- **Localização:** solicitação de permissão e leitura pontual de latitude e longitude pelo `expo-location`.
- **Associação:** envio da notícia selecionada e das coordenadas ao backend via `POST /registros`.
- **Registros:** consulta via `GET /registros` e exibição dos registros persistidos.
- **Navegação:** transição entre as quatro telas com React Navigation.
- **Tratamento de erros:** mensagens para falhas de rede, localização e gravação.

**Importante:** o app não identifica notícias próximas ao usuário. A associação geográfica significa que uma notícia escolhida foi vinculada à localização do dispositivo no momento do registro.

## 2. Tecnologias

| Tecnologia | Finalidade |
|---|---|
| React Native | Interface móvel |
| Expo | Execução e desenvolvimento |
| React Navigation (`@react-navigation/native` e `@react-navigation/native-stack`) | Navegação entre telas |
| Expo Location (`expo-location`) | Geolocalização sob demanda |
| Fetch API | Requisições HTTP/HTTPS |
| API de Notícias do IBGE v3 | Fonte das notícias |

## 3. Estrutura de arquivos

```text
mobile/
├── App.js             # Telas, navegação e requisições
├── app.json           # Configuração do Expo e permissões
├── package.json       # Dependências e scripts
├── README.md          # Documentação do frontend
└── src/
    └── config.js      # Endereço do backend
```

No projeto entregue, as quatro telas estão organizadas como componentes dentro de `App.js`.

## 4. Pré-requisitos

- Node.js LTS e npm instalados no computador.
- Expo Go no celular ou emulador Android/iOS compatível.
- Conexão à internet para consultar o IBGE.
- Backend do IBGE News em execução para as funções de salvar e listar registros.
- Celular e computador na mesma rede local, caso o backend esteja hospedado no computador.

## 5. Instalação e execução

Abra um terminal na pasta `mobile` e execute:

```bash
npm install
npx expo install --fix
npx expo start
```

O Expo exibirá opções para abrir o app em um emulador ou escanear o QR Code com o Expo Go. Se a versão do Expo Go não for compatível com o SDK do projeto, ajuste as dependências conforme a versão instalada.

### Configurar o backend

Edite `src/config.js`:

```js
// IP do computador que está executando o backend na rede local
export const API_URL = 'http://192.168.1.100:3001';
```

Substitua `192.168.1.100` pelo IP real do computador. Exemplos:

| Ambiente | URL típica |
|---|---|
| Celular físico na mesma rede Wi-Fi | `http://IP_DO_COMPUTADOR:3001` |
| Emulador Android | `http://10.0.2.2:3001` |
| Simulador iOS no mesmo computador | `http://localhost:3001` |

**Atenção:** `localhost` em um celular físico aponta para o próprio celular, não para o computador. Confira também o firewall e a porta `3001`. O HTTP sem criptografia está previsto apenas para desenvolvimento local; em produção, use HTTPS.

## 6. Telas do aplicativo

### Notícias

- Faz uma requisição à API do IBGE quando a tela é aberta pela primeira vez.
- Exibe as notícias retornadas, com título, data e introdução.
- Permite selecionar uma notícia e acessar a tela de detalhes.
- Apresenta opção de nova tentativa quando a consulta falha.

### Detalhes

- Exibe título, data de publicação e introdução da notícia selecionada.
- Abre o link da notícia completa no navegador.
- Encaminha a notícia selecionada à tela de localização.

### Localização

- Solicita permissão de localização em primeiro plano.
- Captura as coordenadas atuais com `Location.getCurrentPositionAsync`.
- Exibe latitude e longitude.
- Se uma notícia foi selecionada, permite enviar os dados ao backend.

### Registros

- Consulta o backend ao acessar a tela.
- Lista notícias associadas às coordenadas salvas no banco de dados.
- Exibe uma mensagem quando não há registros ou quando o servidor está indisponível.

## 7. Integração com a API do IBGE

**Endpoint utilizado:**

```text
GET https://servicodados.ibge.gov.br/api/v3/noticias/?qtd=20&page=1&tipo=noticia
```

O frontend usa `fetch` para obter a resposta JSON e lê o array `items`. Os principais campos utilizados são:

| Campo | Uso |
|---|---|
| `id` | Identificador da notícia |
| `titulo` | Título exibido na lista e nos detalhes |
| `introducao` | Resumo exibido na interface |
| `data_publicacao` | Data exibida e enviada ao backend |
| `link` | Endereço da notícia completa |

Exemplo simplificado de consulta:

```js
const resposta = await fetch(
  'https://servicodados.ibge.gov.br/api/v3/noticias/?qtd=20&page=1&tipo=noticia'
);
if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
const dados = await resposta.json();
const noticias = Array.isArray(dados.items) ? dados.items : [];
```

A versão atual consulta a primeira página com até 20 notícias; não há paginação infinita implementada.

## 8. Geolocalização e privacidade

A localização é obtida **somente após uma ação do usuário**, com permissão em primeiro plano:

```js
import * as Location from 'expo-location';

const permissao = await Location.requestForegroundPermissionsAsync();
if (permissao.status === 'granted') {
  const posicao = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.Balanced,
  });
  console.log(posicao.coords.latitude, posicao.coords.longitude);
}
```

O aplicativo não faz rastreamento contínuo nem coleta em segundo plano. As coordenadas são dados pessoais potencialmente sensíveis: obtenha consentimento informado para seu armazenamento e proteja o backend antes de disponibilizar o projeto publicamente.

## 9. Comunicação com o backend

### Salvar associação: `POST /registros`

O frontend envia um JSON como:

```json
{
  "noticiaId": 123,
  "titulo": "Exemplo de notícia",
  "dataPublicacao": "01/01/2026 10:00:00",
  "latitude": -7.94,
  "longitude": -34.87
}
```

A resposta esperada em caso de sucesso é HTTP `201`.

### Consultar associações: `GET /registros`

O frontend recebe um array JSON com campos como `id`, `titulo`, `latitude`, `longitude` e `criado_em`. O backend do projeto retorna até 100 registros, ordenados do mais recente para o mais antigo.

## 10. Como testar

1. Inicie o backend com `npm start` na pasta `backend`.
2. Configure `API_URL` e inicie o frontend com `npx expo start`.
3. Abra **Notícias** e confira se os dados do IBGE aparecem.
4. Abra uma notícia e confira **Detalhes**.
5. Toque em **Associar à minha localização**.
6. Autorize o acesso e toque em **Obter localização atual**.
7. Toque em **Salvar notícia e localização**.
8. Abra **Registros** e confirme a associação gravada.
9. Opcionalmente, confira os dados diretamente em `GET http://localhost:3001/registros` no computador que hospeda o backend.

### Problemas comuns

| Problema | Verificação |
|---|---|
| Notícias não carregam | Conexão à internet e disponibilidade da API do IBGE |
| Erro de conexão com o backend | IP, porta 3001, firewall e rede local |
| Permissão de localização negada | Permissões do aplicativo nas configurações do dispositivo |
| Localização indisponível | GPS/serviços de localização ativados e ambiente de teste |
| Erro de dependências do Expo | Execute `npx expo install --fix` e confira a compatibilidade do SDK |

## 11. Limitações e melhorias futuras

- Implementar paginação e busca de notícias.
- Separar componentes e serviços em arquivos específicos conforme o projeto crescer.
- Adicionar testes automatizados e indicadores de carregamento mais detalhados.
- Implementar autenticação e exclusão de registros no backend.
- Utilizar HTTPS em ambientes publicados.
- Adicionar política de privacidade e retenção de dados de localização.

## 12. Referências

- [API de Notícias do IBGE](https://servicodados.ibge.gov.br/api/docs/noticias?versao=3)
- [React Native](https://reactnative.dev/)
- [Expo](https://docs.expo.dev/)
- [Expo Location](https://docs.expo.dev/versions/latest/sdk/location/)
- [React Navigation](https://reactnavigation.org/)

---

**Projeto:** IBGE News  
**Módulo:** Frontend React Native  
**Finalidade:** Projeto acadêmico de integração com API pública, geolocalização e backend REST.
