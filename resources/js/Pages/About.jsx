import { Head } from '@inertiajs/react'
import { Download, ExternalLink } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import FadeInContainer, { FadeInItem } from '@/Components/common/FadeInContainer'
import { Button, Card, PageHeader } from '@/Components/ui'
import { AUTHOR, FEATURES, LINKS, PIX_PAYLOAD, REPOSITORY_URL, TECHNOLOGIES } from '@/Constants/about'
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout'

const ExternalText = ({ href, children }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="font-medium text-theme-accent underline underline-offset-2 hover:no-underline">
    {children}
    <span className="sr-only"> (abre em outra aba)</span>
  </a>
)

const megabytes = (bytes) => `${Math.round(bytes / 1024 / 1024)} MB`

export default function About({ app = null }) {
  return (
    <AuthenticatedLayout>
      <Head title="Sobre" />

      <FadeInContainer className="mx-auto w-full max-w-4xl space-y-5">
        <FadeInItem type="fast">
          <PageHeader title="Sobre o Financialite" subtitle="Um gerenciador de finanças pessoais gratuito, sem anúncios e de código aberto." />
        </FadeInItem>

        <FadeInItem type="subtle" className="space-y-4">
          <Card title="O que dá para fazer">
            <ul className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
              {FEATURES.map(({ icon: Icon, title, text }) => (
                <li key={title} className="flex gap-3">
                  <span className="icon-chip"><Icon aria-hidden="true" /></span>
                  <div>
                    <h3 className="text-sm font-semibold text-content-primary">{title}</h3>
                    <p className="mt-0.5 text-sm text-content-muted">{text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Card>

          {app && (
            <Card title="Aplicativo para Android">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 text-sm text-content-secondary">
                  <p>{[app.version && `Versão ${app.version}`, megabytes(app.size)].filter(Boolean).join(' · ')}</p>
                  <p className="mt-1 text-content-muted">Ao instalar, o Android pode pedir para liberar apps de fontes desconhecidas.</p>
                </div>
                <Button as="a" href={app.url} download icon={Download}>Baixar o APK</Button>
              </div>
            </Card>
          )}

          <Card title="O projeto">
            <div className="max-w-prose space-y-3 text-sm leading-6 text-content-secondary">
              <p>
                O Financialite é feito por <ExternalText href={AUTHOR.url}>{AUTHOR.name}</ExternalText>, desenvolvedor full-stack. É um projeto pessoal, sem fins comerciais, e continua recebendo recursos novos.
              </p>
              <p>
                O código está no <ExternalText href={REPOSITORY_URL}>repositório do GitHub</ExternalText>. É possível ler, sugerir melhorias e avisar sobre erros por lá.
              </p>
              <p className="text-content-muted">Feito com {TECHNOLOGIES.slice(0, -1).join(', ')} e {TECHNOLOGIES.at(-1)}.</p>
            </div>
            <ul className="mt-4 flex flex-wrap gap-2">
              {LINKS.map((link) => (
                <li key={link.label}>
                  <Button as="a" variant="secondary" size="sm" iconRight={ExternalLink} href={link.url} target="_blank" rel="noopener noreferrer">{link.label}</Button>
                </li>
              ))}
            </ul>
          </Card>

          <Card title="Apoiar com um PIX">
            <div className="flex flex-col items-center gap-5 sm:flex-row">
              {/* Fundo branco fixo: o leitor precisa do contraste, no claro e no escuro. */}
              <div className="shrink-0 overflow-hidden rounded-chip bg-white ring-1 ring-line">
                <QRCodeSVG value={PIX_PAYLOAD} size={176} level="M" marginSize={3} title="QR code do PIX para doação" />
              </div>
              <p className="max-w-prose text-sm leading-6 text-content-secondary">
                Se o app ajuda você, uma doação ajuda a manter o projeto. Aponte a câmera do aplicativo do seu banco para o código e escolha o valor.
              </p>
            </div>
          </Card>
        </FadeInItem>
      </FadeInContainer>
    </AuthenticatedLayout>
  )
}
