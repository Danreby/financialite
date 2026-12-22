import { Briefcase, Gift, Home, Laptop, TrendingUp, Wallet, Zap } from 'lucide-react'

/** Tipos de renda aceitos pelo servidor (Income::VALID_TYPES). */
export const INCOME_TYPES = [
  { value: 'salary', label: 'Salário', icon: Briefcase },
  { value: 'freelance', label: 'Freelance', icon: Laptop },
  { value: 'investment', label: 'Investimento', icon: TrendingUp },
  { value: 'rental', label: 'Aluguel', icon: Home },
  { value: 'benefit', label: 'Benefício', icon: Gift },
  { value: 'pix', label: 'Pix', icon: Zap },
  { value: 'other', label: 'Outro', icon: Wallet },
]

export const incomeType = (value) => INCOME_TYPES.find((type) => type.value === value) ?? INCOME_TYPES[INCOME_TYPES.length - 1]
