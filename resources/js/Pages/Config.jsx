import { Head } from '@inertiajs/react'
import FadeInContainer, { FadeInItem } from '@/Components/common/FadeInContainer'
import DataCard from '@/Components/system/settings/DataCard'
import GoogleSettingsCard from '@/Components/system/settings/GoogleSettingsCard'
import PasswordCard from '@/Components/system/settings/PasswordCard'
import ProfileCard from '@/Components/system/settings/ProfileCard'
import SessionsCard from '@/Components/system/settings/SessionsCard'
import ThemeSettingsCard from '@/Components/system/settings/ThemeSettingsCard'
import { PageHeader } from '@/Components/ui'
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout'

const SECTIONS = [
  { id: 'perfil', label: 'Perfil' },
  { id: 'seguranca', label: 'Segurança' },
  { id: 'aparencia', label: 'Aparência' },
  { id: 'dados', label: 'Dados' },
]

const Section = ({ id, children }) => (
  <section id={id} aria-label={SECTIONS.find((section) => section.id === id).label} className="scroll-mt-24 space-y-4">
    {children}
  </section>
)

export default function Config({ memberSince, sessions = [] }) {
  return (
    <AuthenticatedLayout>
      <Head title="Configurações" />

      <FadeInContainer className="mx-auto w-full max-w-4xl space-y-5">
        <FadeInItem type="fast" className="space-y-4">
          <PageHeader title="Configurações" subtitle="Seus dados, o acesso à conta e a aparência do app." />
          <nav aria-label="Seções de configurações" className="flex flex-wrap gap-2">
            {SECTIONS.map((section) => (
              <a key={section.id} href={`#${section.id}`} className="inline-flex h-9 items-center rounded-chip border border-line bg-surface-raised px-3.5 text-sm font-medium text-content-secondary transition-colors hover:border-line-strong hover:text-content-primary">
                {section.label}
              </a>
            ))}
          </nav>
        </FadeInItem>

        <FadeInItem type="subtle" className="space-y-8">
          <Section id="perfil"><ProfileCard memberSince={memberSince} /></Section>
          <Section id="seguranca">
            <PasswordCard />
            <GoogleSettingsCard />
            <SessionsCard sessions={sessions} />
          </Section>
          <Section id="aparencia"><ThemeSettingsCard /></Section>
          <Section id="dados"><DataCard /></Section>
        </FadeInItem>
      </FadeInContainer>
    </AuthenticatedLayout>
  )
}
