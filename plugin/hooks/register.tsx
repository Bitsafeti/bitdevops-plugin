// Mod do Claude Code: mostra o andamento da publicação do Bitdev Ops numa faixa acima do prompt e na linha de
// status. Só reage aos resultados das ferramentas publicar/acompanhar/cancelar do servidor MCP deste plugin: sem rede, sem a
// chave, e o estado guarda apenas o que a ferramenta já devolveu ao modelo.
import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import type { BitdevopsPub } from '../types'
import { deAcompanhar, dePublicar, estruturado, etapaAtual, etapasDe } from './etapas'

// Troque a tag quando os campos de BitdevopsPub mudarem: o valor antigo sobrevive a um reload.
const pub = atom({ plugin: 'bitdevops', key: 'pub' } as const, null, { shape: 'pub-3' })

// Nome com que as ferramentas chegam ao hook: mcp__plugin_<plugin>_<servidor>__<ferramenta>.
const FERRAMENTAS = /^mcp__plugin_bitdevops_bitdevops__(publicar|acompanhar|cancelar)$/

// Sem notícia das ferramentas por mais que isto (o modelo parou de chamar acompanhar), a próxima mensagem do cliente
// tira a faixa.
const PARADO_MS = 15 * 60_000

const MARCA = { feito: '✓', agora: '●', falhou: '✗', cancelada: '–', falta: '○' } as const

function status(p: BitdevopsPub | null): string | undefined {
  if (p === null || p.fase !== 'running') {
    return undefined
  }
  return `Bitdev Ops: ${etapaAtual(p) ?? 'publicando'} (${p.minutos} min)`
}

export const register: Register = on => {
  on('tool.call', { tool: FERRAMENTAS }, async ($, e, next) => {
    const ran = await next(e)
    const o = estruturado(ran)
    if (o === undefined) {
      return ran
    }
    const novo = String(e.tool).endsWith('__publicar') ? dePublicar(o) : deAcompanhar(o)
    if (novo !== undefined) {
      novo.visto = await $.clock.now()
      await update($, pub, antes => (novo.app === '' && antes?.publicacao === novo.publicacao ? { ...novo, app: antes.app } : novo))
      $.ui.status(status(novo))
    }
    return ran
  }).catch(($, e, next) => next(e)) // a faixa nunca atrapalha a ferramenta: falhou aqui, o resultado segue igual

  // Publicação terminada (ou sem notícia há mais de PARADO_MS) fica na tela até a próxima mensagem do cliente; não
  // conta notificação, agenda nem outra sessão.
  on('prompt.submit', { origin: { kind: /^(composer|bridge|sdk)$/ } }, async ($, e, next) => {
    const p = await read($, pub)
    if (p !== null && (p.fase !== 'running' || (await $.clock.now()) - p.visto > PARADO_MS)) {
      await update($, pub, () => null)
      $.ui.status(undefined)
    }
    return next(e)
  }).catch(($, e, next) => next(e))

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const p = await read($, pub)
    if (p === null || e.props.hasSurvey) {
      return next(e)
    }
    const { Box, Text } = $.ui.resolve(e)
    const titulo = (
      <Text>
        <Text weight="bold">Bitdev Ops</Text>
        {p.app !== '' ? ` · ${p.app}` : ''}
      </Text>
    )

    if (p.fase === 'succeeded') {
      return (
        <Box flexDirection="column">
          {titulo}
          <Text color="success">✓ No ar: {p.url !== '' ? p.url : '(sem URL)'}</Text>
        </Box>
      )
    }

    const etapas = etapasDe(p)
    const linha = (
      <Text>
        {etapas.map((et, i) => (
          <Text
            color={et.estado === 'feito' ? 'success' : et.estado === 'falhou' ? 'error' : undefined}
            dimColor={et.estado === 'falta' || et.estado === 'cancelada'}
            weight={et.estado === 'agora' ? 'bold' : undefined}
          >
            {i > 0 ? '  ' : ''}
            {MARCA[et.estado]} {et.nome}
          </Text>
        ))}
      </Text>
    )

    if (p.fase === 'running') {
      const parado = e.props.isWorking ? 0 : Math.floor(((await $.clock.now()) - p.visto) / 60_000)
      return (
        <Box flexDirection="column">
          {titulo}
          {linha}
          {p.detalhe !== '' ? <Text>{p.detalhe}</Text> : null}
          <Text dimColor>
            {p.minutos} min
            {p.previsto !== '' ? ` (previsão: ${p.previsto})` : ''}
            {e.props.isWorking ? '' : `${parado > 0 ? ` · sem notícia há ${parado} min` : ''} · peça "acompanhar" para atualizar`}
          </Text>
        </Box>
      )
    }

    if (p.fase === 'canceled') {
      return (
        <Box flexDirection="column">
          {titulo}
          {linha}
          <Text>Cancelada{p.passo === 'queue' ? ' antes de começar' : ` em ${etapaAtual(p) ?? 'uma etapa'}`}: nada mudou no app.</Text>
        </Box>
      )
    }

    return (
      <Box flexDirection="column">
        {titulo}
        {linha}
        <Text color="error">Parou em {etapaAtual(p) ?? 'uma etapa'}: veja a mensagem acima para corrigir.</Text>
      </Box>
    )
  })
}
