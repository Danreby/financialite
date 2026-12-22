import React, { useState, useMemo, useCallback } from 'react';
import axios from 'axios';
import { Head } from '@inertiajs/react';
import { toast } from 'react-toastify';
import { AnimatePresence } from 'framer-motion';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import Modal from '@/Components/common/Modal';
import PrimaryButton from '@/Components/common/buttons/PrimaryButton';
import SecondaryButton from '@/Components/common/buttons/SecondaryButton';
import DangerButton from '@/Components/common/buttons/DangerButton';
import ScrollArea from '@/Components/common/ScrollArea';
import BillForm from '@/Components/system/BillForm';
import BillPaymentForm from '@/Components/system/BillPaymentForm';
import BillCard from '@/Components/system/contas/BillCard';
import BillHistoryModal from '@/Components/system/contas/BillHistoryModal';
import FadeInContainer, { FadeInItem } from '@/Components/common/FadeInContainer';
import { formatCurrency, getNextDueInfo } from '@/Utils/bills';
import { ReceiptText, Wallet, AlertTriangle, CalendarClock, TrendingUp, CreditCard } from 'lucide-react';

export default function Contas({ bills: initialBills = [], categories = [] }) {
	const [bills, setBills] = useState(initialBills);
	const [saving, setSaving] = useState(false);
	const [filter, setFilter] = useState('all');
	const [search, setSearch] = useState('');

	const [isFormOpen, setIsFormOpen] = useState(false);
	const [editingBill, setEditingBill] = useState(null);
	const [payingBill, setPayingBill] = useState(null);
	const [deletingBill, setDeletingBill] = useState(null);
	const [historyBill, setHistoryBill] = useState(null);

	const loadBills = useCallback(async () => {
		try {
			const response = await axios.get(route('bills.index'));
			const data = response.data;
			setBills(Array.isArray(data) ? data : (data?.data ?? []));
		} catch {
			//
		}
	}, []);

	const stats = useMemo(() => {
		const active = bills.filter((b) => b.status === 'active');
		const totalMonthly = active
			.filter((b) => b.recurrence_type === 'monthly')
			.reduce((acc, b) => acc + (parseFloat(b.amount) || 0), 0);

		const totalYearly = active
			.filter((b) => b.recurrence_type === 'yearly')
			.reduce((acc, b) => acc + (parseFloat(b.amount) || 0), 0);

		const annualCost = totalMonthly * 12 + totalYearly;

		const totalPaidThisYear = bills.reduce((acc, b) => {
			return acc + (b.payment_stats?.total_paid_this_year ?? 0);
		}, 0);

		let overdue = 0;
		let upcoming = 0;
		active.forEach((b) => {
			const info = getNextDueInfo(b);
			if (!info || info.paid) return;
			if (info.overdue) overdue++;
			else if (typeof info.daysUntil === 'number' && info.daysUntil <= 7) upcoming++;
		});

		const categoryMap = {};
		active.filter((b) => b.recurrence_type === 'monthly').forEach((b) => {
			const key = b.category?.name || 'Sem categoria';
			const color = b.category?.color || '#6b7280';
			if (!categoryMap[key]) categoryMap[key] = { name: key, color, amount: 0 };
			categoryMap[key].amount += parseFloat(b.amount) || 0;
		});
		const topCategories = Object.values(categoryMap)
			.sort((a, b) => b.amount - a.amount)
			.slice(0, 4);

		return { total: bills.length, active: active.length, totalMonthly, annualCost, totalPaidThisYear, overdue, upcoming, topCategories };
	}, [bills]);

	const filteredBills = useMemo(() => {
		let result = [...bills];

		if (filter === 'active') result = result.filter((b) => b.status === 'active');
		else if (filter === 'inactive') result = result.filter((b) => b.status === 'inactive');
		else if (filter === 'overdue') {
			result = result.filter((b) => {
				const info = getNextDueInfo(b);
				return info?.overdue;
			});
		}

		if (search.trim()) {
			const term = search.toLowerCase().trim();
			result = result.filter((b) =>
				b.title.toLowerCase().includes(term) ||
				(b.description && b.description.toLowerCase().includes(term)) ||
				(b.category?.name && b.category.name.toLowerCase().includes(term))
			);
		}

		return result;
	}, [bills, filter, search]);

	const handleFormSuccess = useCallback(async () => {
		setIsFormOpen(false);
		setEditingBill(null);
		await loadBills();
	}, [loadBills]);

	const handleEdit = (bill) => {
		setEditingBill(bill);
		setIsFormOpen(true);
	};

	const handlePay = (bill) => {
		const today = new Date();
		today.setHours(0, 0, 0, 0);

		let dueDate;
		if (bill.next_due_date) {
			dueDate = bill.next_due_date;
		} else if (bill.recurrence_type === 'monthly') {
			const d = new Date(today.getFullYear(), today.getMonth(), bill.due_day);
			dueDate = d.toISOString().split('T')[0];
		} else if (bill.start_date) {
			dueDate = bill.start_date;
		} else {
			dueDate = today.toISOString().split('T')[0];
		}

		setPayingBill({ ...bill, due_date: dueDate });
	};

	const handlePaySuccess = useCallback(async () => {
		setPayingBill(null);
		toast.success('Pagamento registrado com sucesso!');
		await loadBills();
	}, [loadBills]);

	const handleToggle = async (bill) => {
		setSaving(true);
		try {
			await axios.patch(route('bills.toggle', bill.id));
			const newStatus = bill.status === 'active' ? 'inactive' : 'active';
			setBills((prev) =>
				prev.map((b) => (b.id === bill.id ? { ...b, status: newStatus } : b))
			);
			toast.success(newStatus === 'active' ? 'Conta ativada.' : 'Conta desativada.');
		} catch (error) {
			console.error(error);
			toast.error('Não foi possível atualizar o status.');
		} finally {
			setSaving(false);
		}
	};

	const handleDelete = (bill) => {
		setDeletingBill(bill);
	};

	const handleHistory = (bill) => {
		setHistoryBill(bill);
	};

	const confirmDelete = async () => {
		if (!deletingBill) return;
		setSaving(true);
		try {
			await axios.delete(route('bills.destroy', deletingBill.id));
			setBills((prev) => prev.filter((b) => b.id !== deletingBill.id));
			toast.success('Conta removida.');
			setDeletingBill(null);
		} catch (error) {
			console.error(error);
			const data = error.response?.data;
			toast.error(data?.error ?? data?.message ?? 'Não foi possível remover a conta.');
		} finally {
			setSaving(false);
		}
	};

	const filterTabs = [
		{ key: 'all', label: 'Todas', count: bills.length },
		{ key: 'active', label: 'Ativas', count: stats.active },
		{ key: 'overdue', label: 'Vencidas', count: stats.overdue },
		{ key: 'inactive', label: 'Inativas', count: bills.length - stats.active },
	];

	return (
		<AuthenticatedLayout>
			<Head title="Contas a Pagar" />

			<FadeInContainer className="w-full max-w-[1450px] 2xl:max-w-[1500px] mx-auto px-3 py-2 space-y-4 sm:px-4 sm:py-3 lg:px-5 lg:py-4">

				<FadeInItem type="fast">
					<header className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
						<div>
							<h1 className="text-xl sm:text-2xl font-bold text-content-primary flex items-center gap-2">
								<ReceiptText className="w-6 h-6 text-theme-accent" />
								Contas a Pagar
							</h1>
							<p className="text-xs sm:text-sm text-content-muted mt-0.5">
								Acompanhe suas contas recorrentes e pagamentos.
							</p>
						</div>
						<PrimaryButton
							type="button"
							onClick={() => { setEditingBill(null); setIsFormOpen(true); }}
							className="rounded-xl px-4 py-2 text-xs sm:text-sm font-medium"
						>
							<span className="mr-1.5">+</span> Nova Conta
						</PrimaryButton>
					</header>
				</FadeInItem>

				<FadeInItem type="subtle">
					<div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-2 sm:gap-3">
						<div className="rounded-xl border border-line bg-surface-raised p-3 sm:p-4 shadow-sm">
							<div className="flex items-center gap-3">
								<div className="flex h-9 w-9 items-center justify-center rounded-lg bg-info-soft">
									<ReceiptText className="w-4 h-4 text-info-strong" />
								</div>
								<div className="min-w-0">
									<p className="text-xs text-content-muted truncate">Contas ativas</p>
									<p className="text-sm sm:text-base font-semibold text-content-primary">{stats.active}</p>
									<p className="text-xs text-content-muted">{stats.total} cadastradas</p>
								</div>
							</div>
						</div>

						<div className="rounded-xl border border-line bg-surface-raised p-3 sm:p-4 shadow-sm">
							<div className="flex items-center gap-3">
								<div className="flex h-9 w-9 items-center justify-center rounded-lg bg-success-soft">
									<Wallet className="w-4 h-4 text-success-strong" />
								</div>
								<div className="min-w-0">
									<p className="text-xs text-content-muted truncate">Custo mensal</p>
									<p className="text-sm sm:text-base font-semibold text-content-primary">{formatCurrency(stats.totalMonthly)}</p>
									<p className="text-xs text-content-muted">recorrentes</p>
								</div>
							</div>
						</div>

						<div className="rounded-xl border border-line bg-surface-raised p-3 sm:p-4 shadow-sm">
							<div className="flex items-center gap-3">
								<div className="flex h-9 w-9 items-center justify-center rounded-lg bg-theme-accent-soft">
									<TrendingUp className="w-4 h-4 text-theme-accent" />
								</div>
								<div className="min-w-0">
									<p className="text-xs text-content-muted truncate">Projeção anual</p>
									<p className="text-sm sm:text-base font-semibold text-content-primary">{formatCurrency(stats.annualCost)}</p>
									<p className="text-xs text-content-muted">estimado</p>
								</div>
							</div>
						</div>

						<div className="rounded-xl border border-line bg-surface-raised p-3 sm:p-4 shadow-sm">
							<div className="flex items-center gap-3">
								<div className="flex h-9 w-9 items-center justify-center rounded-lg bg-info-soft">
									<CreditCard className="w-4 h-4 text-info-strong" />
								</div>
								<div className="min-w-0">
									<p className="text-xs text-content-muted truncate">Pago este ano</p>
									<p className="text-sm sm:text-base font-semibold text-content-primary">{formatCurrency(stats.totalPaidThisYear)}</p>
									<p className="text-xs text-content-muted">acumulado</p>
								</div>
							</div>
						</div>

						<div className="rounded-xl border border-line bg-surface-raised p-3 sm:p-4 shadow-sm">
							<div className="flex items-center gap-3">
								<div className={`flex h-9 w-9 items-center justify-center rounded-lg ${stats.overdue > 0 ? 'bg-danger-soft' : 'bg-surface-sunken'}`}>
									<AlertTriangle className={`w-4 h-4 ${stats.overdue > 0 ? 'text-danger-strong' : 'text-content-muted'}`} />
								</div>
								<div className="min-w-0">
									<p className="text-xs text-content-muted truncate">Vencidas</p>
									<p className={`text-sm sm:text-base font-semibold ${stats.overdue > 0 ? 'text-danger-strong' : 'text-content-primary'}`}>{stats.overdue}</p>
									<p className="text-xs text-content-muted">{stats.overdue > 0 ? 'Atenção!' : 'Nenhuma'}</p>
								</div>
							</div>
						</div>

						<div className="rounded-xl border border-line bg-surface-raised p-3 sm:p-4 shadow-sm">
							<div className="flex items-center gap-3">
								<div className="flex h-9 w-9 items-center justify-center rounded-lg bg-warning-soft">
									<CalendarClock className="w-4 h-4 text-warning-strong" />
								</div>
								<div className="min-w-0">
									<p className="text-xs text-content-muted truncate">Próx. 7 dias</p>
									<p className="text-sm sm:text-base font-semibold text-content-primary">{stats.upcoming}</p>
									<p className="text-xs text-content-muted">a vencer</p>
								</div>
							</div>
						</div>
					</div>
				</FadeInItem>

				<div className="grid grid-cols-1 xl:grid-cols-4 gap-4">

					{stats.topCategories.length > 0 && (
						<FadeInItem type="subtle" className="xl:col-span-1">
							<div className="surface-card relative overflow-hidden h-full">
								<div className="p-3 sm:p-4 border-b border-line">
									<h2 className="text-sm font-semibold text-content-primary">Por categoria</h2>
									<p className="text-xs text-content-muted mt-0.5">Contas mensais ativas</p>
								</div>
								<div className="p-3 sm:p-4 space-y-3">
									{stats.topCategories.map((cat) => (
										<div key={cat.name}>
											<div className="flex items-center justify-between mb-1">
												<div className="flex items-center gap-1.5 min-w-0">
													<span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: cat.color }} />
													<span className="text-xs text-content-secondary truncate">{cat.name}</span>
												</div>
												<span className="text-xs font-medium text-content-primary ml-2">{formatCurrency(cat.amount)}</span>
											</div>
											<div className="h-1.5 w-full rounded-full bg-surface-sunken">
												<div
													className="h-1.5 rounded-full transition-all duration-500"
													style={{
														width: `${Math.min(100, (cat.amount / stats.totalMonthly) * 100)}%`,
														backgroundColor: cat.color,
													}}
												/>
											</div>
										</div>
									))}

									<div className="pt-2 border-t border-line flex justify-between text-xs">
										<span className="text-content-muted">Total mensal</span>
										<span className="font-semibold text-content-primary">{formatCurrency(stats.totalMonthly)}</span>
									</div>
								</div>
							</div>
						</FadeInItem>
					)}

					<FadeInItem type="subtle" className={stats.topCategories.length > 0 ? 'xl:col-span-3' : 'xl:col-span-4'}>
						<div className="surface-card relative overflow-hidden">
							<div className="p-3 sm:p-4 border-b border-line">
								<div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
									<div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
										{filterTabs.map((tab) => (
											<button
												key={tab.key}
												onClick={() => setFilter(tab.key)}
												className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
													filter === tab.key
														? 'bg-theme-accent/10 text-theme-accent dark:bg-theme-accent/20'
														: 'text-content-muted hover:text-content-secondary hover:bg-surface-sunken'
												}`}
											>
												{tab.label}
												<span className={`inline-flex items-center justify-center h-4 min-w-[16px] px-1 rounded-full text-xs font-semibold ${
													filter === tab.key
														? 'bg-theme-accent/20 text-theme-accent'
														: 'bg-surface-sunken text-content-muted'
												}`}>
													{tab.count}
												</span>
											</button>
										))}
									</div>

									<div className="relative">
										<input
											type="text"
											value={search}
											onChange={(e) => setSearch(e.target.value)}
											placeholder="Buscar conta..."
											className="w-full sm:w-56 rounded-xl border border-line bg-surface-raised px-3 py-2 pl-9 text-xs sm:text-sm shadow-sm focus:border-theme-accent focus:ring-1 focus:ring-theme-accent text-content-primary"
											maxLength={255}
										/>
										<svg className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-content-muted" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
											<path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
										</svg>
									</div>
								</div>
							</div>

							<div className="p-3 sm:p-4">
								{filteredBills.length > 0 ? (
									<ScrollArea maxHeightClassName="max-h-[560px] sm:max-h-[620px]" className="pr-1 space-y-2">
										<AnimatePresence mode="popLayout">
											{filteredBills.map((bill) => (
												<BillCard
													key={bill.id}
													bill={bill}
													onEdit={handleEdit}
													onPay={handlePay}
													onToggle={handleToggle}
													onDelete={handleDelete}
													onHistory={handleHistory}
													saving={saving}
												/>
											))}
										</AnimatePresence>
									</ScrollArea>
								) : (
									<div className="flex flex-col items-center justify-center py-12 text-center">
										<div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-surface-sunken mb-3">
											<span className="text-2xl">{search ? '🔍' : '📋'}</span>
										</div>
										<h3 className="text-sm font-medium text-content-primary mb-1">
											{search ? 'Nenhuma conta encontrada' : 'Nenhuma conta cadastrada'}
										</h3>
										<p className="text-xs text-content-muted max-w-xs">
											{search
												? 'Tente buscar com outros termos.'
												: 'Adicione sua primeira conta para começar a acompanhar pagamentos.'}
										</p>
									</div>
								)}
							</div>
						</div>
					</FadeInItem>
				</div>
			</FadeInContainer>

			<BillForm
				isOpen={isFormOpen}
				onClose={() => { setIsFormOpen(false); setEditingBill(null); }}
				onSuccess={handleFormSuccess}
				categories={categories}
				bill={editingBill}
			/>

			<BillPaymentForm
				isOpen={!!payingBill}
				onClose={() => setPayingBill(null)}
				onSuccess={handlePaySuccess}
				bill={payingBill}
			/>

			<BillHistoryModal
				isOpen={!!historyBill}
				onClose={() => setHistoryBill(null)}
				bill={historyBill}
				onPaymentUpdated={async () => {
					const billId = historyBill?.id;
					try {
						const response = await axios.get(route('bills.index'));
						const data = response.data;
						const fresh = Array.isArray(data) ? data : (data?.data ?? []);
						setBills(fresh);
						const refreshed = fresh.find((b) => b.id === billId);
						if (refreshed) setHistoryBill(refreshed);
					} catch {
						//
					}
				}}
			/>

			<Modal
				isOpen={!!deletingBill}
				onClose={() => !saving && setDeletingBill(null)}
				maxWidth="sm"
				title="Remover conta"
			>
				<div className="space-y-4">
					<div className="flex items-center gap-3 p-3 rounded-xl bg-danger-soft">
						<div className="flex h-10 w-10 items-center justify-center rounded-full bg-danger-soft">
							<svg className="w-5 h-5 text-danger-strong" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
								<path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
							</svg>
						</div>
						<div>
							<p className="text-sm font-medium text-danger-strong">
								{deletingBill?.title}
							</p>
							<p className="text-xs text-danger-strong">
								{formatCurrency(deletingBill?.amount)}
							</p>
						</div>
					</div>

					<p className="text-xs text-content-muted">
						Essa ação não pode ser desfeita. O histórico de pagamentos também será removido.
					</p>

					<div className="flex items-center justify-end gap-2 pt-1">
						<SecondaryButton
							type="button"
							onClick={() => setDeletingBill(null)}
							className="rounded-xl px-4 py-2 text-sm"
						>
							Cancelar
						</SecondaryButton>
						<DangerButton type="button" onClick={confirmDelete} disabled={saving} className="rounded-xl">
							{saving ? 'Removendo...' : 'Remover'}
						</DangerButton>
					</div>
				</div>
			</Modal>
		</AuthenticatedLayout>
	);
}
