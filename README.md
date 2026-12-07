# Bitdev Ops para o Claude Code

Abra o Claude Code na pasta do seu projeto, diga **"publica"** e receba a URL do app no ar.

## Antes de começar

- Claude Code instalado: terminal, extensão do VS Code ou aba **Code** do aplicativo de desktop do Claude.
- `git` instalado (o Claude Code usa o git para baixar o plugin). No Windows: Git for Windows.
- A chave do Bitdev Ops (começa com `bd_`), recebida no cadastro. Hoje o acesso é por essa chave.

Funciona no Linux (x86_64 e arm64), no macOS (Intel e Apple Silicon) e no Windows (x86_64).

## Instalar no terminal ou no VS Code (dois comandos, dentro do Claude Code)

```
/plugin marketplace add https://github.com/Bitsafeti/bitdevops-plugin.git
/plugin install bitdevops@bitdevops
```

Na instalação o Claude Code pode abrir a tela de opções do plugin: dá para colar a chave ali ou deixar em branco e
informar depois (veja "Configurar a chave"). Reinicie o Claude Code (ou rode `/reload-plugins`) depois de instalar.

## Instalar no aplicativo de desktop do Claude

Funciona na aba **Code** do aplicativo (sessão local; não funciona em sessão WSL):

1. **Configurações > Plugins > Adicionar > Adicionar marketplace** e cole a URL
   `https://github.com/Bitsafeti/bitdevops-plugin.git`. Depois, instale o plugin **Bitdev Ops** quando o aplicativo
   oferecer; se ele já aparecer instalado, siga adiante.
2. Feche e abra o aplicativo.
3. Abra uma sessão na pasta do projeto e configure a chave pela página local (abaixo).

Depois de adicionar, a tela **Configurações > Plugins** não lista o plugin Bitdev Ops: é normal. Ela também não mostra
as opções do plugin, então a chave não vai por ali.

## Configurar a chave

Em qualquer lugar (aplicativo de desktop, terminal ou VS Code; Windows, macOS ou Linux), diga:

```
configura a chave do Bitdev Ops
```

O plugin abre no seu navegador uma página que só existe neste computador (endereço `http://127.0.0.1:...`, vale 5
minutos e uma vez só). Cole a chave `bd_...` no campo mascarado e clique em **Guardar**: o plugin confere a chave no
Bitdev Ops e o Claude mostra "Pronto: chave guardada neste computador. Cliente: ...". Confira se é o seu cliente. Se
o navegador não abrir, abra o endereço que o Claude mostrar.

- A chave fica guardada só neste computador, na pasta de dados do plugin, num arquivo que só o seu usuário lê; ela só
  é enviada à API do Bitdev Ops.
- Para trocar: diga de novo "configura a chave do Bitdev Ops". Para apagar: "apaga a chave do Bitdev Ops".
- No terminal e no VS Code também dá por `/plugin configure bitdevops` (campo **Chave do Bitdev Ops**, mascarado, no
  cofre de credenciais do Claude Code). Se preenchida ali, essa chave vale antes da guardada pela página.
- **Nunca cole a chave no chat.**
- O campo **URL da API** fica vazio (vale a API do Bitdev Ops). Só preencha se o suporte mandar outro endereço.
- Sessão por SSH (Claude Code rodando em outra máquina): a página abre na máquina remota; use `/plugin configure
  bitdevops`.

## Publicar

Na pasta do projeto (Node, Python ou Go), diga:

```
publica
```

O Claude Code confere o projeto, envia, acompanha a publicação (de 10 a 30 minutos) e mostra a URL quando o app
estiver no ar. Outros pedidos que funcionam: "como está meu app", "mostra os logs", "quero ver os dados do meu banco".

## Atualizar o plugin

**Terminal e VS Code:** digite `/plugin`, vá à aba **Marketplaces**, escolha `bitdevops` e atualize (**Update
marketplace**; segundo a documentação do Claude Code, atualiza o catálogo e o plugin instalado). Ali mesmo dá para
ligar a atualização automática. Depois reinicie o Claude Code (ou rode `/reload-plugins`). Se o `/plugin` ainda mostrar
a versão antiga, abra o plugin na aba **Installed** e use **Update now**, ou desinstale e instale de novo.

**Aplicativo de desktop:** o botão **Verificar atualizações** em **Gerenciar marketplaces** só atualiza o catálogo e
não troca o plugin instalado. O caminho que funciona:

1. Remova o marketplace `bitdevops`.
2. Adicione de novo pela URL: **Configurações > Plugins > Adicionar > Adicionar marketplace**, cole
   `https://github.com/Bitsafeti/bitdevops-plugin.git`.
3. Feche e abra o aplicativo.

Pode ser preciso configurar a chave de novo depois disso: diga "configura a chave do Bitdev Ops".

## Conferir os arquivos (opcional)

O arquivo `SHA256SUMS` lista o sha256 de cada arquivo deste repositório. No Linux ou no macOS, na pasta do
repositório: `sha256sum -c SHA256SUMS` (macOS: `shasum -a 256 -c SHA256SUMS`).

## Licença

Todos os direitos reservados. Uso permitido aos clientes do Bitdev Ops. Veja `LICENSE`.
