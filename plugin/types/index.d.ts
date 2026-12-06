// Contrato do estado do mod de progresso: só o que as ferramentas publicar/acompanhar já devolveram ao modelo.
export type BitdevopsPub = {
  app: string
  publicacao: string
  /** running | succeeded | failed | canceled */
  fase: string
  /** passo técnico atual (source, build, push, verify, scan, promote, sign, app) */
  passo: string
  /** passos técnicos concluídos */
  feitos: string[]
  minutos: number
  /** o que o passo está fazendo agora, em português (ex.: "instalando as dependências"); '' = nada */
  detalhe: string
  /** previsão da publicação inteira (ex.: "10 a 30 min"); '' = sem previsão */
  previsto: string
  url: string
  /** $.clock.now() da última notícia das ferramentas (ms) */
  visto: number
}

declare module 'claude-code' {
  interface PluginState {
    bitdevops: { pub: Shaped<BitdevopsPub | null> }
  }
}
