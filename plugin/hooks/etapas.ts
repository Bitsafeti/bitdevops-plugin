// Tradução do resultado estruturado de publicar/acompanhar/cancelar (servidor MCP do plugin) para o estado do mod e para as
// etapas que o cliente entende. Funções puras: sem $, sem rede.
import type { BitdevopsPub } from '../types'

export type EstadoEtapa = 'feito' | 'agora' | 'falhou' | 'cancelada' | 'falta'

export type Etapa = { nome: string; estado: EstadoEtapa }

// Os 8 passos técnicos da publicação agrupados em etapas de linguagem do cliente.
export const ETAPAS: readonly { nome: string; passos: readonly string[] }[] = [
  { nome: 'Código', passos: ['source'] },
  { nome: 'Imagem', passos: ['build', 'push'] },
  { nome: 'Segurança', passos: ['verify', 'scan'] },
  { nome: 'Publicação', passos: ['promote', 'sign'] },
  { nome: 'No ar', passos: ['app'] },
]

const PASSOS = new Set(ETAPAS.flatMap(e => e.passos))

/** Etapas com o estado de cada uma. */
export function etapasDe(p: BitdevopsPub): Etapa[] {
  const feitos = new Set(p.feitos)
  if (p.fase === 'succeeded') {
    return ETAPAS.map(e => ({ nome: e.nome, estado: 'feito' }))
  }
  const pronta = ETAPAS.map(e => e.passos.every(s => feitos.has(s)))
  // A etapa atual é a do passo informado; sem passo conhecido, a primeira que falta.
  let atual = ETAPAS.findIndex((e, i) => !pronta[i] && e.passos.includes(p.passo))
  if (atual < 0) {
    atual = pronta.indexOf(false)
  }
  const marca: EstadoEtapa = p.fase === 'running' ? 'agora' : p.fase === 'canceled' ? 'cancelada' : 'falhou'
  return ETAPAS.map((e, i) => ({
    nome: e.nome,
    estado: pronta[i] ? 'feito' : i === atual ? marca : 'falta',
  }))
}

/** A etapa atual (em andamento, onde falhou ou onde foi cancelada); undefined quando não há. */
export function etapaAtual(p: BitdevopsPub): string | undefined {
  return etapasDe(p).find(e => e.estado === 'agora' || e.estado === 'falhou' || e.estado === 'cancelada')?.nome
}

type Obj = Record<string, unknown>

/**
 * O resultado estruturado de uma chamada de ferramenta MCP no hook tool.call. A declaração tipa `result` de ferramenta
 * MCP como unknown; aceita as formas possíveis: o JSON do structuredContent em texto (o que a 2.1.32x entrega), um
 * objeto com structuredContent, o próprio objeto, uma lista de blocos { type: 'text', text } com JSON, e `text` com
 * JSON. Erro, recusa ou nada que case: undefined (a faixa não desenha nada).
 */
export function estruturado(ran: { result?: unknown; text?: string; isError?: true; deny?: string }): Obj | undefined {
  if (ran.deny !== undefined || ran.isError) {
    return undefined
  }
  return deValor(ran.result, 0) ?? deValor(ran.text, 0)
}

function deValor(v: unknown, fundo: number): Obj | undefined {
  if (fundo > 4) {
    return undefined
  }
  if (typeof v === 'string') {
    try {
      return deValor(JSON.parse(v), fundo + 1)
    } catch {
      return undefined
    }
  }
  if (Array.isArray(v)) {
    for (const b of v) {
      if (isObj(b) && b.type === 'text' && typeof b.text === 'string') {
        const o = deValor(b.text, fundo + 1)
        if (o !== undefined) {
          return o
        }
      }
    }
    return undefined
  }
  if (!isObj(v)) {
    return undefined
  }
  if (isObj(v.structuredContent)) {
    return v.structuredContent
  }
  if (Array.isArray(v.content)) {
    return deValor(v.content, fundo + 1)
  }
  return v
}

/** Estado novo a partir do resultado de publicar (publicação recém-criada ou já em curso). */
export function dePublicar(o: Obj): BitdevopsPub | undefined {
  const app = str(o.app)
  const publicacao = str(o.publicacao)
  if (app === '' || publicacao === '') {
    return undefined
  }
  // Publicação de outro pedido já em curso: o app dela não é necessariamente o pedido; acompanhar preenche.
  return {
    app: o.em_curso_anterior === true ? '' : app,
    publicacao,
    fase: 'running',
    passo: '',
    feitos: [],
    minutos: 0,
    detalhe: '',
    previsto: previsto(o),
    url: '',
    visto: 0,
  }
}

/** Estado novo a partir do resultado de acompanhar (ou de cancelar, que devolve os mesmos campos). */
export function deAcompanhar(o: Obj): BitdevopsPub | undefined {
  const publicacao = str(o.publicacao)
  const fase = str(o.fase)
  if (publicacao === '' || fase === '') {
    return undefined
  }
  const feitos = Array.isArray(o.passos_feitos)
    ? o.passos_feitos.filter((s): s is string => typeof s === 'string' && PASSOS.has(s))
    : []
  const url = str(o.url)
  return {
    app: str(o.app),
    publicacao,
    fase,
    passo: str(o.passo),
    feitos,
    minutos: typeof o.minutos === 'number' && o.minutos >= 0 ? Math.floor(o.minutos) : 0,
    detalhe: str(o.detalhe).slice(0, 80),
    previsto: previsto(o),
    url: /^https?:\/\/[^\s]+$/.test(url) ? url : '',
    visto: 0,
  }
}

// "10 a 30 min" a partir de previsto_min/previsto_max (inteiros positivos, min <= max); senão ''.
function previsto(o: Obj): string {
  const lo = o.previsto_min
  const hi = o.previsto_max
  if (typeof lo !== 'number' || typeof hi !== 'number' || !Number.isInteger(lo) || !Number.isInteger(hi) || lo < 1 || hi < lo || hi > 600) {
    return ''
  }
  return `${lo} a ${hi} min`
}

function isObj(v: unknown): v is Obj {
  return typeof v === 'object' && v !== null && !Array.isArray(v)
}

// Texto curto e sem caracteres de controle (nada de escape de terminal vindo do servidor).
function str(v: unknown): string {
  return typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f-\u009f]/g, '').slice(0, 300) : ''
}
