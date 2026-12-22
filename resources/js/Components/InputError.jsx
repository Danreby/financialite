export default function InputError({ message, className = '', ...props }) {
    return message ? (
        <p
            {...props}
            className={'text-sm text-danger-strong ' + className}
        >
            {message}
        </p>
    ) : null;
}
