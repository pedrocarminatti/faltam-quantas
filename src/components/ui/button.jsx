const variants = {
  destructive: 'button-danger',
  default: 'button-primary',
  secondary: 'button-secondary',
}

export function Button({ className = '', variant = 'default', type = 'button', ...props }) {
  return (
    <button
      type={type}
      className={`${variants[variant] ?? variants.default} ${className}`}
      {...props}
    />
  )
}
