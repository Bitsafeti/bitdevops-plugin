# Bitdev Ops para o Claude Code

Abra o Claude Code na pasta do seu projeto, diga **"publica"** e receba a URL do app no ar.

## Antes de começar

- Claude Code instalado (terminal ou extensão do VS Code).
- `git` instalado (o Claude Code usa o git para baixar o plugin). No Windows: Git for Windows.
- A chave do Bitdev Ops (começa com `bd_`), recebida no cadastro. Hoje o acesso é por essa chave.

Funciona no Linux (x86_64 e arm64), no macOS (Intel e Apple Silicon) e no Windows (x86_64).

## Instalar (dois comandos, dentro do Claude Code)

```
/plugin marketplace add https://github.com/Bitsafeti/bitdevops-plugin.git
/plugin install bitdevops@bitdevops
```

Na instalação o Claude Code abre a tela de configuração do plugin. Reinicie o Claude Code (ou rode `/reload-plugins`)
depois de instalar.

## Aplicativo de desktop do Claude

O plugin é para o Claude Code: no terminal, no VS Code e na aba **Code** do aplicativo de desktop do Claude (sessão
local; não funciona em sessão WSL). No aplicativo:

1. **Configurações > Plugins > Adicionar > Adicionar marketplace** e cole a URL
   `https://github.com/Bitsafeti/bitdevops-plugin.git`.
2. Instale o plugin **Bitdev Ops**.
3. Configure a chave `bd_...` nas opções do plugin.

## Configurar a chave

- Na tela de configuração, cole a chave `bd_...` no campo **Chave do Bitdev Ops**. O campo é mascarado e a chave fica
  no cofre de credenciais do Claude Code, não em arquivo do projeto.
- Para trocar depois: `/plugin configure bitdevops`.
- **Nunca cole a chave no chat.**
- O campo **URL da API** fica vazio (vale a API do Bitdev Ops). Só preencha se o suporte mandar outro endereço.

## Publicar

Na pasta do projeto (Node, Python ou Go), diga:

```
publica
```

O Claude Code confere o projeto, envia, acompanha a publicação (de 10 a 30 minutos) e mostra a URL quando o app
estiver no ar. Outros pedidos que funcionam: "como está meu app", "mostra os logs", "quero ver os dados do meu banco".

## Atualizar

```
/plugin marketplace update bitdevops
```

Depois reinicie o Claude Code. Para receber atualizações sozinho: `/plugin`, aba **Marketplaces**, escolha
`bitdevops` e ligue a atualização automática.

## Conferir os arquivos (opcional)

O arquivo `SHA256SUMS` lista o sha256 de cada arquivo deste repositório. No Linux ou no macOS, na pasta do
repositório: `sha256sum -c SHA256SUMS` (macOS: `shasum -a 256 -c SHA256SUMS`).

## Licença

Todos os direitos reservados. Uso permitido aos clientes do Bitdev Ops. Veja `LICENSE`.
