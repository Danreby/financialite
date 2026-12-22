import { forwardRef, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import Field from './Field';
import Input from './Input';

/** Campo de senha com rótulo, erro e botão para mostrar o que foi digitado. */
const PasswordField = forwardRef(function PasswordField({ id, label = 'Senha', helper, error, required = true, autoComplete = 'current-password', ...props }, ref) {
    const [visible, setVisible] = useState(false);
    const Icon = visible ? EyeOff : Eye;

    return (
        <Field id={id} label={label} helper={helper} error={error} required={required}>
            <Input
                ref={ref}
                type={visible ? 'text' : 'password'}
                autoComplete={autoComplete}
                autoCapitalize="none"
                spellCheck={false}
                trailing={
                    <button
                        type="button"
                        onClick={() => setVisible((current) => !current)}
                        aria-label={`${visible ? 'Ocultar' : 'Mostrar'} ${label.toLowerCase()}`}
                        aria-pressed={visible}
                        className="-mr-1.5 flex h-8 w-8 items-center justify-center rounded-lg text-content-muted transition-colors hover:text-content-primary"
                    >
                        <Icon aria-hidden="true" className="h-4 w-4" />
                    </button>
                }
                {...props}
            />
        </Field>
    );
});

export default PasswordField;
