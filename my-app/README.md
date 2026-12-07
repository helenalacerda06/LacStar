# LacStar

Frontend React (Create React App) do projeto. A integração disponível com o
backend atual usa somente `GET /usuarios` e `POST /usuarios`.

## Configurar a URL da API

Em desenvolvimento, copie o exemplo para `.env.local` na pasta `my-app/`:

```bash
cp .env.example .env.local
```

O exemplo aponta para `http://localhost:3001`. Também é possível informar a
variável ao iniciar o servidor:

```bash
REACT_APP_API_URL=http://localhost:3001 npm start
```

O Create React App incorpora `REACT_APP_API_URL` no bundle durante o build.
Para produção, configure a URL pública do backend antes de executar
`npm run build`; quando o site usa HTTPS, a API também deve estar acessível por HTTPS.
Alterar a variável depois de gerar o bundle não muda a URL nele configurada.

Essa variável é pública e fica visível no navegador. Configure somente o
endereço da API: nunca inclua usuário, senha ou credenciais do MySQL no frontend.

## Cadastro e listagem de usuários

O formulário da página inicial envia `nome`, `email` e `data_nascimento`.
Depois de um cadastro confirmado, o fluxo atual segue para `/home`. A página
`/usuarios` lista os usuários retornados pelo backend; o cabeçalho também usa
essa listagem para localizar o usuário cujo `id` foi salvo no navegador.

Login e avaliações continuam usando suas integrações existentes e não foram
adaptados para o backend de usuários.

## Testes e build

Na pasta `my-app/`:

```bash
npm test -- --watchAll=false --runInBand
REACT_APP_API_URL=http://localhost:3001 npm run build
```
