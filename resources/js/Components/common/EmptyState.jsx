import UiEmptyState from '@/Components/ui/EmptyState';

export default function EmptyState({ icon, title, description, action }) {
	return <UiEmptyState icon={typeof icon === 'string' ? undefined : icon} title={title} text={description} action={action} />;
}
