import React from 'react';
import { AlertCircle, CheckCircle2, CreditCard, Wallet } from 'lucide-react';
import FaturaProgressRing from '@/Components/system/fatura/FaturaProgressRing';
import PrimaryButton from '@/Components/common/buttons/PrimaryButton';
import SecondaryButton from '@/Components/common/buttons/SecondaryButton';
import { formatCurrency } from '@/Lib/formatters';

function StatBox({ label, value, variant = 'default' }) {
	const valueClass = {
		paid: 'text-success-strong',
		remaining: 'themed-amount',
		default: 'text-content-primary',
		muted: 'text-content-muted',
	}[variant];

	return (
		<div className="flex flex-col gap-0.5 rounded-xl bg-surface-sunken px-3 py-2.5">
			<p className="text-xs font-semibold text-content-muted">
				{label}
			</p>
			<p className={`text-sm sm:text-base font-bold leading-tight ${valueClass}`}>
				{value}
			</p>
		</div>
	);
}

export default function FaturaPaymentSummaryCard({
	dueDay = null,
	closingDay = null,
	totalSpent = 0,
	totalPending,
	totalPaid = 0,
	isPaid = false,
	isPartiallyPaid = false,
	hasRemainingPostPayment = false,
	isCurrentPending = false,
	onPayFull,
	onPayPartial,
}) {
	const pendingBase = totalPending ?? totalSpent;
	const remaining = Math.max(0, pendingBase - totalPaid);
	const progressPercent = totalSpent > 0 ? Math.round(Math.min(totalPaid / totalSpent, 1) * 100) : 0;
	const hasPayments = totalPaid > 0;

	return (
		<div
			className={`surface-card relative overflow-hidden transition-colors ${
				isPaid
					? 'bg-success-soft border border-success/30'
					: hasRemainingPostPayment
					? 'bg-surface-raised border border-warning/30'
					: isPartiallyPaid
					? 'bg-surface-raised border border-warning/30'
					: 'bg-surface-raised'
			}`}
		>
			<div className="flex items-center justify-between px-4 sm:px-5 pt-4 sm:pt-5 pb-3">
				<div className="flex items-center gap-2">
					<CreditCard className="w-4 h-4 shrink-0 text-content-muted" />
					<h3 className="text-xs sm:text-sm font-semibold text-content-secondary">
						Pagamento da fatura
					</h3>
				</div>

				{isPaid && (
					<div className="flex items-center gap-1.5 rounded-full bg-success-soft px-2.5 py-1">
						<CheckCircle2 className="w-3.5 h-3.5 text-success-strong" />
						<span className="text-xs font-semibold text-success-strong">
							Paga
						</span>
					</div>
				)}

				{hasRemainingPostPayment && !isPaid && (
					<span className="rounded-full bg-warning-soft px-2.5 py-1 text-xs font-semibold text-warning-strong">
						Novas cobranças
					</span>
				)}

				{isPartiallyPaid && !isPaid && !hasRemainingPostPayment && (
					<span className="rounded-full bg-warning-soft px-2.5 py-1 text-xs font-semibold text-warning-strong">
						Paga em parte
					</span>
				)}
			</div>

			<div className="flex flex-col sm:flex-row items-center gap-5 sm:gap-6 px-4 sm:px-5 pb-4 sm:pb-5">
				<div className="shrink-0">
					<FaturaProgressRing
						totalSpent={totalSpent}
						totalPaid={totalPaid}
						isPaid={isPaid}
						size={136}
					>
						<span className="text-xs text-content-muted leading-none mb-1">
							Total
						</span>
						<span
							className={`text-base sm:text-[17px] font-bold leading-tight ${
								isPaid
									? 'text-success-strong'
									: 'text-content-primary'
							}`}
						>
							{formatCurrency(totalSpent)}
						</span>
						{totalSpent > 0 && (
							<span
								className={`text-xs font-medium leading-none mt-1 ${
									isPaid ? 'text-success-strong' : 'text-content-muted'
								}`}
							>
								{progressPercent}%
							</span>
						)}
					</FaturaProgressRing>
				</div>

				<div className="flex-1 w-full space-y-3">
					<div>
						<div className="h-2 w-full rounded-full bg-surface-sunken overflow-hidden">
							<div
								className={`h-full rounded-full transition-all duration-700 ease-out ${
									isPaid
										? 'bg-success'
										: hasPayments
										? 'bg-theme-accent'
										: 'bg-surface-sunken'
								}`}
								style={{ width: `${progressPercent}%` }}
							/>
						</div>
						{hasPayments && !isPaid && (
							<p className="mt-1 text-right text-xs text-content-muted">
								{progressPercent}% pago
							</p>
						)}
					</div>

					<div className="grid grid-cols-2 gap-2">
						<StatBox
							label="Pago"
							value={formatCurrency(totalPaid)}
							variant={hasPayments || isPaid ? 'paid' : 'muted'}
						/>
						<StatBox
							label={isPaid ? 'Quitado' : 'A pagar'}
							value={formatCurrency(isPaid ? totalSpent : remaining)}
							variant={isPaid ? 'muted' : 'remaining'}
						/>
					</div>

					{(dueDay || closingDay) && (
						<dl className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-content-muted">
							{closingDay && (
								<div className="flex gap-1.5"><dt>Fecha</dt><dd className="font-semibold text-content-primary">todo dia {closingDay}</dd></div>
							)}
							{dueDay && (
								<div className="flex gap-1.5"><dt>Vence</dt><dd className="font-semibold text-content-primary">todo dia {dueDay}</dd></div>
							)}
						</dl>
					)}

					{hasRemainingPostPayment && (
						<div className="flex items-start gap-2 rounded-xl bg-warning-soft border border-warning/30 px-3 py-2.5">
							<AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-warning-strong" />
							<p className="text-xs text-warning-strong font-medium leading-snug">
								Novas cobranças foram adicionadas após o pagamento desta fatura.
								Pague o valor restante para quitá-la completamente.
							</p>
						</div>
					)}

					{totalSpent > 0 && (!isPaid || hasRemainingPostPayment) && (
						<div className="flex flex-col xs:flex-row gap-2 pt-0.5">
							<PrimaryButton
								type="button"
								onClick={onPayFull}
								className="flex-1 justify-center rounded-full px-4 py-2 text-xs font-semibold"
							>
								{isPartiallyPaid || hasRemainingPostPayment ? 'Pagar o restante' : 'Pagar fatura'}
							</PrimaryButton>
							<SecondaryButton
								type="button"
								onClick={onPayPartial}
								className="flex-1 justify-center rounded-full px-4 py-2 text-xs font-medium"
							>
								<Wallet className="w-3.5 h-3.5 mr-1 shrink-0" />
								Valor personalizado
							</SecondaryButton>
						</div>
					)}

					{isPaid && !hasRemainingPostPayment && (
						<div className="flex items-center gap-2 rounded-xl bg-success-soft px-3 py-2.5">
							<CheckCircle2 className="w-4 h-4 shrink-0 text-success-strong" />
							<p className="text-xs text-success-strong font-medium">
								Fatura quitada com sucesso!
							</p>
						</div>
					)}
				</div>
			</div>
		</div>
	);
}
