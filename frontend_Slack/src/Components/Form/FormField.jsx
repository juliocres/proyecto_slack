import { useState } from 'react'
import './form.css'

function EyeIcon() {
  return (
    <svg
      width='20'
      height='20'
      viewBox='0 0 24 24'
      fill='none'
      stroke='currentColor'
      strokeWidth='2'
      strokeLinecap='round'
      strokeLinejoin='round'
      aria-hidden='true'
    >
      <path d='M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z' />
      <circle cx='12' cy='12' r='3' />
    </svg>
  )
}

function EyeOffIcon() {
  return (
    <svg
      width='20'
      height='20'
      viewBox='0 0 24 24'
      fill='none'
      stroke='currentColor'
      strokeWidth='2'
      strokeLinecap='round'
      strokeLinejoin='round'
      aria-hidden='true'
    >
      <path d='M17.94 17.94A10.94 10.94 0 0 1 12 19c-7 0-11-7-11-7a21.77 21.77 0 0 1 5.06-5.94' />
      <path d='M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 7 11 7a21.8 21.8 0 0 1-3.17 4.26' />
      <path d='M14.12 14.12a3 3 0 1 1-4.24-4.24' />
      <line x1='1' y1='1' x2='23' y2='23' />
    </svg>
  )
}

function FormField({
  label,
  name,
  id,
  type = 'text',
  value,
  onChange,
  placeholder,
  maxLength,
  multiline = false,
  rows = 4,
  required = false,
}) {
  const [showPassword, setShowPassword] = useState(false)
  const isPasswordField = !multiline && type === 'password'
  const resolvedType = isPasswordField && showPassword ? 'text' : type
  const currentLength = String(value ?? '').length
  const hasCounter = Boolean(maxLength)
  const inputProps = {
    name,
    id,
    value,
    onChange,
    placeholder,
    maxLength,
    required,
  }

  const inputClassName = [
    'form-input',
    hasCounter ? 'form-input--with-counter' : '',
    isPasswordField ? 'form-input--with-toggle' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className='form-field'>
      <label className='form-label' htmlFor={id}>
        {label}
      </label>

      <div className={`form-input-wrapper${multiline ? ' form-input-wrapper--textarea' : ''}`}>
        {multiline ? (
          <textarea
            {...inputProps}
            className={`form-input form-textarea${hasCounter ? ' form-textarea--with-counter' : ''}`}
            rows={rows}
          />
        ) : (
          <input
            {...inputProps}
            className={inputClassName}
            type={resolvedType}
          />
        )}

        {isPasswordField && (
          <button
            type='button'
            className='form-password-toggle'
            onClick={() => setShowPassword(visible => !visible)}
            aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            aria-pressed={showPassword}
            title={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
          >
            {showPassword ? <EyeOffIcon /> : <EyeIcon />}
          </button>
        )}

        {hasCounter && (
          <span
            className={`form-field-counter${currentLength >= maxLength ? ' form-field-counter--limit' : ''}`}
          >
            {currentLength}/{maxLength}
          </span>
        )}
      </div>
    </div>
  )
}

export default FormField
